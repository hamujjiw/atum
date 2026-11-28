"""Agregator Batch 1 Kota 3 Okayama N4 (Tahap 1–3): `paw-37` s.d. `paw-42`."""
from n4.common import attach_n4_sessions, reset_n4_registry
from n4.paw37 import build_paw37
from n4.paw38 import build_paw38
from n4.paw39 import build_paw39
from n4.paw40 import build_paw40
from n4.paw41 import build_paw41
from n4.paw42 import build_paw42


def build_okayama_batch1(with_sessions=True, assume_clips=True):
    """Bangun 6 Paw pertama Kota 3 Okayama (`paw-37`..`paw-42`) secara bersih & idempoten."""
    reset_n4_registry()
    paws = [
        build_paw37(),
        build_paw38(),
        build_paw39(),
        build_paw40(),
        build_paw41(),
        build_paw42(),
    ]
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips)
    return paws


__all__ = [
    'build_okayama_batch1',
    'build_paw37',
    'build_paw38',
    'build_paw39',
    'build_paw40',
    'build_paw41',
    'build_paw42',
]
