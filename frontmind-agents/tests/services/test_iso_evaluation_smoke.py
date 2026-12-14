"""Prueba básica de carga: evaluaciones repetidas deben ser estables y completarse.

No es una prueba de rendimiento absoluto: el límite de tiempo es amplio a propósito
para no ser inestable en equipos lentos.
"""
import time

from services.iso_service import evaluate_iso_25010

PAGE = (
    '<html lang="es"><head><title>Prueba</title>'
    '<meta name="viewport" content="width=device-width, initial-scale=1"></head>'
    "<body><main><h1>Inicio</h1><img src='a.png' alt='logo'>"
    "<form><label for='u'>Usuario</label><input id='u' type='text'>"
    "<button>Enviar</button></form></main></body></html>"
)


def test_repeated_evaluations_are_stable_and_bounded():
    started = time.perf_counter()
    scores = []
    for _ in range(20):
        result = evaluate_iso_25010(PAGE)
        assert 0 <= result["global_score"] <= 100
        scores.append(result["global_score"])
    elapsed = time.perf_counter() - started

    assert len(set(scores)) == 1, "la evaluación debe ser determinista"
    assert elapsed < 60, f"20 evaluaciones tardaron {elapsed:.1f}s"
