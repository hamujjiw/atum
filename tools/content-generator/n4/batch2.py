"""Agregator Batch 2 Kota 3 Okayama N4 (Tahap 4–6): `paw-43` s.d. `paw-48`."""
from n4.batch1 import build_okayama_batch1
from n4.common import attach_n4_sessions
from n4.paw43 import build_paw43
from n4.paw44 import build_paw44
from n4.paw45 import build_paw45
from n4.paw46 import build_paw46
from n4.paw47 import build_paw47
from n4.paw48 import build_paw48


def build_okayama_batch2(with_sessions=True, assume_clips=True):
    """Bangun 6 Paw Tahap 4–6 Kota 3 Okayama (`paw-43`..`paw-48`) secara bersih & idempoten.

    Membangun kamus Batch 1 (`paw-37`..`paw-42`) terlebih dahulu ke registri `N4_KNOWN`
    agar referensi silang kosakata Batch 1 (mis. `korakuen`, `kibidango`, `momo`, `kanji`,
    `otosu-v`, `hataraku-v`, `arubaito`) selalu tersedia tanpa duplikasi kunci kata.
    """
    b1 = build_okayama_batch1(with_sessions=False, assume_clips=assume_clips)
    paws = [
        build_paw43(),
        build_paw44(),
        build_paw45(),
        build_paw46(),
        build_paw47(),
        build_paw48(),
    ]
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips, prior_paws=b1)
    return paws


__all__ = [
    'build_okayama_batch2',
    'build_paw43',
    'build_paw44',
    'build_paw45',
    'build_paw46',
    'build_paw47',
    'build_paw48',
]
