"""Agregator Batch 3 Kota 4 Kobe (Tahap 6 akhir & Tahap 7–8): `paw-64` s.d. `paw-68` + `ujian-kobe`."""
from n4.kobe_common import attach_kobe_sessions, reset_kobe_registry
from n4.paw64 import build_paw64
from n4.paw65 import build_paw65
from n4.paw66 import build_paw66
from n4.paw67 import build_paw67
from n4.paw68 import build_paw68
from n4.ujian_kobe import EXAM_ID, EXAM_PASS_SCORE, build_ujian_kobe


def build_kobe_batch3_paws(with_sessions=True, assume_clips=True):
    """Bangun 5 Paw terakhir Kota 4 Kobe (`paw-64`..`paw-68`) secara bersih & idempoten."""
    reset_kobe_registry()
    paws = [
        build_paw64(),
        build_paw65(),
        build_paw66(),
        build_paw67(),
        build_paw68(),
    ]
    if with_sessions:
        attach_kobe_sessions(paws, assume_clips=assume_clips)
    return paws


def build_kobe_batch3(with_sessions=True, assume_clips=True):
    """Bangun paket lengkap Batch 3 Kota 4 Kobe (`paw-64`..`paw-68` + `ujian-kobe`) secara idempoten."""
    paws = build_kobe_batch3_paws(with_sessions=with_sessions, assume_clips=assume_clips)
    ujian = build_ujian_kobe()
    return {
        'paws': paws,
        'ujian': ujian,
    }


__all__ = [
    'EXAM_ID',
    'EXAM_PASS_SCORE',
    'build_kobe_batch3',
    'build_kobe_batch3_paws',
    'build_paw64',
    'build_paw65',
    'build_paw66',
    'build_paw67',
    'build_paw68',
    'build_ujian_kobe',
]
