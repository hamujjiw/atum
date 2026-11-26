"""Agregator Batch 2 Kota 4 Kobe (Tahap 4–6): `paw-59` s.d. `paw-63`."""
from n4.kobe_batch1 import build_kobe_batch1
from n4.kobe_common import attach_kobe_sessions, reset_kobe_registry
from n4.paw59 import build_paw59
from n4.paw60 import build_paw60
from n4.paw61 import build_paw61
from n4.paw62 import build_paw62
from n4.paw63 import build_paw63


def build_kobe_batch2(with_sessions=True, assume_clips=True):
    """Bangun 5 Paw Batch 2 Kota 4 Kobe (`paw-59`..`paw-63`) secara bersih & idempoten.

    Memuat kamus Batch 1 (`paw-53`..`paw-58`) ke registri Kobe terlebih dahulu agar rujukan silang
    kata Kobe awal (mis. `gomi`, `ruuru`, `basho`, `okureru-v`, `mamoru-v`) selalu tersedia dan
    konsisten saat `build_kobe_batch2()` dipanggil terpisah maupun berantai.
    """
    reset_kobe_registry()
    build_kobe_batch1(with_sessions=False, assume_clips=assume_clips)
    paws = [
        build_paw59(),
        build_paw60(),
        build_paw61(),
        build_paw62(),
        build_paw63(),
    ]
    if with_sessions:
        attach_kobe_sessions(paws, assume_clips=assume_clips)
    return paws


__all__ = [
    'build_kobe_batch2',
    'build_paw59',
    'build_paw60',
    'build_paw61',
    'build_paw62',
    'build_paw63',
]
