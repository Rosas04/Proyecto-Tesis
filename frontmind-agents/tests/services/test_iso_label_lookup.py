"""Regresión: la búsqueda de etiquetas por 'for' (una sola pasada) debe dar el mismo resultado que antes."""
from services.iso_service import evaluate_iso_25010


def _sin_etiqueta(result):
    return [
        f for f in result["findings"]
        if "etiqueta" in f.get("title", "").lower() or "etiqueta" in f.get("description", "").lower()
    ]


def test_input_with_matching_label_is_not_reported():
    html = (
        "<html lang='es'><head><title>t</title></head><body><main>"
        "<label for='nombre'>Nombre</label><input id='nombre' type='text' required>"
        "</main></body></html>"
    )
    assert not any("nombre" in str(f) for f in _sin_etiqueta(evaluate_iso_25010(html)))


def test_input_with_wrapping_label_is_not_reported():
    html = (
        "<html lang='es'><head><title>t</title></head><body><main>"
        "<label>Correo <input id='correo' type='email' required></label>"
        "</main></body></html>"
    )
    assert not any("correo" in str(f) for f in _sin_etiqueta(evaluate_iso_25010(html)))


def test_input_without_label_is_still_reported():
    html = (
        "<html lang='es'><head><title>t</title></head><body><main>"
        "<input id='huerfano' type='text'>"
        "</main></body></html>"
    )
    result = evaluate_iso_25010(html)
    assert "huerfano" in str(result)
