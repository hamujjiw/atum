"""Agregator Batch 3 Kota 3 Okayama N4 (Tahap 7–8): `paw-49` s.d. `paw-52`, agregator penuh 16 Paw & Tes Tiket `tiket-kobe`."""
from n4.batch1 import build_okayama_batch1
from n4.batch2 import build_okayama_batch2
from n4.common import attach_n4_sessions
from n4.paw49 import build_paw49
from n4.paw50 import build_paw50
from n4.paw51 import build_paw51
from n4.paw52 import build_paw52
from n4.ticket_kobe import build_ticket_kobe


def build_okayama_batch3(with_sessions=True, assume_clips=True):
    """Bangun 4 Paw Tahap 7–8 Kota 3 Okayama (`paw-49`..`paw-52`) secara bersih & idempoten.

    Membangun kamus Batch 1 (`paw-37`..`paw-42`) dan Batch 2 (`paw-43`..`paw-48`) terlebih dahulu
    ke registri `N4_KNOWN` agar seluruh referensi silang lintas Tahap 1–6 (mis. `bijutsukan`,
    `korakuen`, `kibidango`, `momo`, `ryokan`, `kurashiki`, `shinkansen`, `tsugi`, `keikaku`,
    `kaiwa`, `yukkuri`, `motta`, `katte`) selalu tersedia tanpa duplikasi kunci kata.
    """
    b1 = build_okayama_batch1(with_sessions=False, assume_clips=assume_clips)
    b2 = build_okayama_batch2(with_sessions=False, assume_clips=assume_clips)
    paws = [
        build_paw49(),
        build_paw50(),
        build_paw51(),
        build_paw52(),
    ]
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips, prior_paws=[*b1, *b2])
    return paws


def build_okayama_all(with_sessions=True, assume_clips=True):
    """Bangun seluruh 16 Paw Kota 3 Okayama (`paw-37`..`paw-52`) secara terurut & idempoten."""
    b1 = build_okayama_batch1(with_sessions=False, assume_clips=assume_clips)
    b2 = build_okayama_batch2(with_sessions=False, assume_clips=assume_clips)
    # Catatan: `build_okayama_batch2` mereset & membangun ulang Batch 1 ke `N4_KNOWN`,
    # sehingga pemanggilan `paw49..paw52` langsung sesudahnya melihat kamus penuh B1+B2.
    b3 = [
        build_paw49(),
        build_paw50(),
        build_paw51(),
        build_paw52(),
    ]
    all_paws = [*b1, *b2, *b3]
    if with_sessions:
        attach_n4_sessions(all_paws, assume_clips=assume_clips)
    return all_paws


__all__ = [
    'build_okayama_batch3',
    'build_okayama_all',
    'build_ticket_kobe',
    'build_paw49',
    'build_paw50',
    'build_paw51',
    'build_paw52',
]
