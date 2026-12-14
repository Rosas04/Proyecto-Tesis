"""Medición de energía y CO2 con CodeCarbon (estimación, no medición de hardware).

Está DESACTIVADA por defecto: cada medición añade ~7,5 s por evaluación (inicio y
parada del tracker, medido el 13/12/2026), y medir no debe costar más energía que
la operación medida. Actívala con FRONTMIND_MEASURE_ENERGY=1 solo para sesiones de
medición. Si CodeCarbon no está instalado o falla, la operación se ejecuta igual.
Los resultados se agregan en data/emissions.csv.
"""

import logging
import os
from contextlib import contextmanager
from pathlib import Path

logger = logging.getLogger(__name__)

ENABLED = os.environ.get("FRONTMIND_MEASURE_ENERGY", "0") == "1"
DATA_DIR = Path(__file__).parent.parent / "data"
OUTPUT_FILE = "emissions.csv"


@contextmanager
def measure_energy(label: str):
    """Mide la energía estimada del bloque envuelto. Devuelve el control sin medir si no hay CodeCarbon."""
    tracker = None
    if ENABLED:
        try:
            from codecarbon import EmissionsTracker, OutputMethod

            DATA_DIR.mkdir(parents=True, exist_ok=True)
            tracker = EmissionsTracker(
                project_name=f"frontmind-{label}",
                output_dir=str(DATA_DIR),
                output_file=OUTPUT_FILE,
                output_methods=[OutputMethod.CSV],
                log_level="error",
            )
            tracker.start()
        except Exception:
            logger.warning("CodeCarbon no pudo iniciarse; se omite la medición de energía.", exc_info=True)
            tracker = None
    try:
        yield
    finally:
        if tracker is not None:
            try:
                tracker.stop()
            except Exception:
                logger.warning("CodeCarbon no pudo detenerse correctamente.", exc_info=True)
