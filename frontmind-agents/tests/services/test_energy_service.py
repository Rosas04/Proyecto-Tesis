"""Medición de energía: debe ser transparente y nunca romper la operación medida."""
import pytest

from services import energy_service


def test_disabled_by_default_unless_explicitly_enabled(monkeypatch):
    monkeypatch.delenv("FRONTMIND_MEASURE_ENERGY", raising=False)
    import importlib

    module = importlib.reload(energy_service)
    assert module.ENABLED is False


def test_disabled_runs_block_without_tracker(monkeypatch):
    monkeypatch.setattr(energy_service, "ENABLED", False)
    ran = []
    with energy_service.measure_energy("test"):
        ran.append(True)
    assert ran == [True]


def test_missing_codecarbon_does_not_break_block(monkeypatch):
    monkeypatch.setattr(energy_service, "ENABLED", True)
    import builtins

    real_import = builtins.__import__

    def fake_import(name, *args, **kwargs):
        if name == "codecarbon":
            raise ImportError("simulado")
        return real_import(name, *args, **kwargs)

    monkeypatch.setattr(builtins, "__import__", fake_import)
    ran = []
    with energy_service.measure_energy("test"):
        ran.append(True)
    assert ran == [True]


def test_exception_inside_block_propagates(monkeypatch):
    monkeypatch.setattr(energy_service, "ENABLED", False)
    with pytest.raises(ValueError):
        with energy_service.measure_energy("test"):
            raise ValueError("error del análisis")


def test_tracker_failure_on_stop_is_swallowed(monkeypatch):
    monkeypatch.setattr(energy_service, "ENABLED", True)

    class FailingTracker:
        def __init__(self, **_kwargs):
            pass

        def start(self):
            pass

        def stop(self):
            raise RuntimeError("fallo simulado")

    import sys
    import types

    fake_module = types.ModuleType("codecarbon")
    fake_module.EmissionsTracker = FailingTracker
    monkeypatch.setitem(sys.modules, "codecarbon", fake_module)

    ran = []
    with energy_service.measure_energy("test"):
        ran.append(True)
    assert ran == [True]
