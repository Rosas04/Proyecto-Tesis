"""Medición de línea base de la evaluación ISO/IEC 25010: tiempo, perfilado y energía.

Uso (desde frontmind-agents/):
    python scripts/medir_evaluacion.py [--n 50] [--pagina ../Front/index.html]

Genera en ../docs/mediciones/:
    perfil_<pagina>.txt       salida de cProfile (funciones más costosas)
    linea_base_<pagina>.json  tiempos, energía (CodeCarbon) y entorno de la medición

La energía es una estimación de CodeCarbon, no una lectura del hardware.
"""

from __future__ import annotations

import argparse
import cProfile
import csv
import io
import json
import os
import platform
import pstats
import re
import statistics
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent
sys.path.insert(0, str(ROOT))

from services import energy_service  # noqa: E402
from services.iso_service import evaluate_iso_25010  # noqa: E402

OUT = REPO / "docs" / "mediciones"


def run_evaluations(html: str, n: int) -> list[float]:
    tiempos = []
    for _ in range(n):
        inicio = time.perf_counter()
        evaluate_iso_25010(html)
        tiempos.append(time.perf_counter() - inicio)
    return tiempos


def perfil(html: str, n: int) -> str:
    prof = cProfile.Profile()
    prof.enable()
    for _ in range(n):
        evaluate_iso_25010(html)
    prof.disable()
    buf = io.StringIO()
    pstats.Stats(prof, stream=buf).sort_stats("cumulative").print_stats(20)
    return buf.getvalue()


def energia(html: str, n: int) -> dict:
    energy_service.ENABLED = True
    ruta_csv = energy_service.DATA_DIR / energy_service.OUTPUT_FILE
    previo = ruta_csv.stat().st_size if ruta_csv.exists() else 0
    with energy_service.measure_energy("linea-base"):
        for _ in range(n):
            evaluate_iso_25010(html)
    energy_service.ENABLED = False
    if not ruta_csv.exists() or ruta_csv.stat().st_size <= previo:
        return {"error": "CodeCarbon no escribió registros"}
    with ruta_csv.open(encoding="utf-8") as f:
        filas = [r for r in csv.DictReader(f) if r.get("project_name") == "frontmind-linea-base"]
    if not filas:
        return {"error": "sin filas para el proyecto linea-base"}
    ultima = filas[-1]
    return {
        "duracion_s": float(ultima["duration"]),
        "energia_kwh": float(ultima["energy_consumed"]),
        "emisiones_kgco2eq": float(ultima["emissions"]),
        "intensidad_red_kgco2eq_kwh": float(ultima["emissions_rate"]) if ultima.get("emissions_rate") else None,
        "pais_iso": ultima.get("country_iso_code"),
        "cpu_modelo": ultima.get("cpu_model"),
        "herramienta": f"codecarbon {ultima.get('codecarbon_version')}",
    }


def pagina_sintetica(elementos: int) -> str:
    """Página determinista con `elementos` bloques (imágenes, botones, campos). Solo para escalado."""
    bloques = []
    for i in range(elementos):
        bloques.append(
            f"<section><h2>Sección {i}</h2><img src='img{i}.png' alt='imagen {i}'>"
            f"<label for='c{i}'>Campo {i}</label><input id='c{i}' type='text'>"
            f"<button>Acción {i}</button></section>"
        )
    return (
        '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Sintética</title>'
        '<meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main>'
        + "".join(bloques)
        + "</main></body></html>"
    )


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--n", type=int, default=50)
    parser.add_argument("--pagina", default=str(REPO / "Front" / "index.html"))
    parser.add_argument("--sintetica", type=int, default=0, help="usar una página sintética con N secciones")
    parser.add_argument("--etiqueta", default="", help="sufijo para el nombre de salida, p. ej. 'optimizado'")
    args = parser.parse_args()

    if args.sintetica:
        html = pagina_sintetica(args.sintetica)
        nombre_pagina = f"sintetica-{args.sintetica}-secciones"
    else:
        html = Path(args.pagina).read_text(encoding="utf-8")
        nombre_pagina = Path(args.pagina).relative_to(REPO).as_posix()
    OUT.mkdir(parents=True, exist_ok=True)

    tiempos = run_evaluations(html, args.n)
    slug = re.sub(r"[^a-z0-9]+", "-", nombre_pagina.lower()).strip("-")
    if args.etiqueta:
        slug = f"{slug}-{args.etiqueta}"
    (OUT / f"perfil_{slug}.txt").write_text(perfil(html, args.n), encoding="utf-8")
    energ = energia(html, args.n)

    resultado = {
        "fecha_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "pagina": nombre_pagina,
        "bytes_html": len(html.encode("utf-8")),
        "evaluaciones": args.n,
        "tiempo_mediano_s": round(statistics.median(tiempos), 4),
        "tiempo_p95_s": round(sorted(tiempos)[int(0.95 * (len(tiempos) - 1))], 4),
        "tiempo_total_s": round(sum(tiempos), 3),
        "energia": energ,
        "entorno": {
            "python": platform.python_version(),
            "sistema": platform.platform(),
            "procesador": platform.processor(),
            "cpus": os.cpu_count(),
        },
    }
    (OUT / f"linea_base_{slug}.json").write_text(json.dumps(resultado, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(resultado, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
