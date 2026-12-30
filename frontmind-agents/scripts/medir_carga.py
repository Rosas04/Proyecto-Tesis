"""Prueba de carga a nivel de endpoint: POST /evaluate/iso con registro de latencias.

Uso (desde frontmind-agents/):
    python scripts/medir_carga.py [--n 60] [--secciones 200]

Ejecuta las peticiones en secuencia contra la aplicación real (TestClient) con la
autenticación de prueba de tests/test_api_security.py. Escribe
../docs/mediciones/carga_evaluate_iso.json.

Limitaciones: no es concurrente; el límite de 60 peticiones por minuto del backend
se respeta a propósito, y la petición 61 debe devolver 429 (control verificado).
"""

from __future__ import annotations

import argparse
import json
import os
import platform
import statistics
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))

API_KEY = "medicion-clave"
TOKEN = "medicion-token"
USER_ID = "22222222-2222-2222-2222-222222222222"


def configurar_entorno() -> None:
    os.environ.update(
        {
            "FRONTMIND_ENV": "production",
            "BACKEND_API_KEY": API_KEY,
            "SUPABASE_URL": "https://example.supabase.co",
            "SUPABASE_ANON_KEY": "anon",
            "ABSTRACT_API_KEY": "abstract",
        }
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--n", type=int, default=60)
    parser.add_argument("--secciones", type=int, default=200)
    args = parser.parse_args()

    configurar_entorno()

    from fastapi.testclient import TestClient

    from core import security
    from core.rate_limit import reset_rate_limits
    from medir_evaluacion import pagina_sintetica

    import main as app_main

    async def usuario_falso(token):
        return USER_ID if token == TOKEN else None

    reset_rate_limits()
    security._token_cache.clear()
    html = pagina_sintetica(args.secciones)
    cabeceras = {"X-API-Key": API_KEY, "Authorization": f"Bearer {TOKEN}"}

    with patch("core.security._fetch_supabase_user_id", side_effect=usuario_falso):
        cliente = TestClient(app_main.app)
        latencias, codigos = [], []
        for _ in range(args.n):
            inicio = time.perf_counter()
            r = cliente.post("/evaluate/iso", json={"html": html}, headers=cabeceras)
            latencias.append(time.perf_counter() - inicio)
            codigos.append(r.status_code)
        exceso = cliente.post("/evaluate/iso", json={"html": html}, headers=cabeceras)

    ok = [c for c in codigos if c == 200]
    resultado = {
        "fecha_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "endpoint": "POST /evaluate/iso",
        "entrada": f"página sintética de {args.secciones} secciones ({len(html.encode('utf-8'))} bytes)",
        "peticiones": args.n,
        "respuestas_200": len(ok),
        "otros_codigos": sorted({c for c in codigos if c != 200}),
        "latencia_mediana_s": round(statistics.median(latencias), 4),
        "latencia_p95_s": round(sorted(latencias)[int(0.95 * (len(latencias) - 1))], 4),
        "latencia_max_s": round(max(latencias), 4),
        "peticion_61_codigo": exceso.status_code,
        "entorno": {"python": platform.python_version(), "sistema": platform.platform()},
        "nota": "Secuencial, dentro del límite de 60/min. No mide concurrencia.",
    }
    salida = REPO / "docs" / "mediciones"
    salida.mkdir(parents=True, exist_ok=True)
    (salida / "carga_evaluate_iso.json").write_text(
        json.dumps(resultado, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(json.dumps(resultado, indent=2, ensure_ascii=False))
    return 0 if len(ok) == args.n and exceso.status_code == 429 else 1


if __name__ == "__main__":
    raise SystemExit(main())
