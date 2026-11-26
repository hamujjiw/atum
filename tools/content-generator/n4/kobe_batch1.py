"""Agregator Batch 1 Kota 4 Kobe (Tahap 1–3): `paw-53` s.d. `paw-58`."""
from n4.kobe_common import attach_kobe_sessions, reset_kobe_registry
from n4.paw53 import build_paw53
from n4.paw54 import build_paw54
from n4.paw55 import build_paw55
from n4.paw56 import build_paw56
from n4.paw57 import build_paw57
from n4.paw58 import build_paw58


def build_kobe_batch1(with_sessions=True, assume_clips=True):
    """Bangun 6 Paw pertama Kota 4 Kobe (`paw-53`..`paw-58`) secara bersih & idempoten."""
    reset_kobe_registry()
    paws = [
        build_paw53(),
        build_paw54(),
        build_paw55(),
        build_paw56(),
        build_paw57(),
        build_paw58(),
    ]
    if with_sessions:
        attach_kobe_sessions(paws, assume_clips=assume_clips)
    return paws


__all__ = [
    'build_kobe_batch1',
    'build_paw53',
    'build_paw54',
    'build_paw55',
    'build_paw56',
    'build_paw57',
    'build_paw58',
]
