"""Agregator Kota 4 Kobe N4 tahap awal: `paw-53` s.d. `paw-55` (pola ことにする/ようにする/てほしい)."""
from n4.batch3 import build_okayama_all
from n4.common import attach_n4_sessions
from n4.paw53 import build_paw53
from n4.paw54 import build_paw54
from n4.paw55 import build_paw55


def build_kobe_batch1(with_sessions=True, assume_clips=True):
    """Bangun Paw 53–55 Kobe di atas kamus penuh Okayama (`paw-37`..`paw-52`)."""
    okayama = build_okayama_all(with_sessions=False, assume_clips=assume_clips)
    paws = [
        build_paw53(),
        build_paw54(),
        build_paw55(),
    ]
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips, prior_paws=okayama)
    return paws


__all__ = ['build_kobe_batch1', 'build_paw53', 'build_paw54', 'build_paw55']
