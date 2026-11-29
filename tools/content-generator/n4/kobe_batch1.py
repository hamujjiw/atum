"""Agregator Kota 4 Kobe N4 tahap awal: `paw-53` s.d. `paw-60` (tahap 1 sampai 4)."""
from n4.batch3 import build_okayama_all
from n4.common import attach_n4_sessions
from n4.paw53 import build_paw53
from n4.paw54 import build_paw54
from n4.paw55 import build_paw55
from n4.paw56 import build_paw56
from n4.paw57 import build_paw57
from n4.paw58 import build_paw58
from n4.paw59 import build_paw59
from n4.paw60 import build_paw60

# Kobe: L04 (pilih kalimat Jepang dari artinya) didahulukan supaya porsinya per Paw paling sedikit 12%
# (pengecualian N4-lebih-banyak-membaca, keputusan pemilik 29 November 2026).
KOBE_ROLES = {
    'recognize': ['L03', 'L06', 'L04', 'L02', 'L09', 'L05', 'L03w'],
    'mix': ['L06', 'L04', 'L02', 'L09', 'L03', 'L07', 'L03w', 'L04w', 'L02w', 'L05'],
    'any': ['L04', 'L03', 'L02', 'L06', 'L09', 'L07', 'L05', 'L02j', 'L03w', 'L04w', 'L02w', 'L02wj'],
}


def build_kobe_batch1(with_sessions=True, assume_clips=True):
    """Bangun Paw 53–60 Kobe di atas kamus penuh Okayama (`paw-37`..`paw-52`)."""
    okayama = build_okayama_all(with_sessions=False, assume_clips=assume_clips)
    paws = [
        build_paw53(),
        build_paw54(),
        build_paw55(),
        build_paw56(),
        build_paw57(),
        build_paw58(),
        build_paw59(),
        build_paw60(),
    ]
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips, prior_paws=okayama, roles=KOBE_ROLES)
    return paws


__all__ = ['build_kobe_batch1', 'build_paw53', 'build_paw54', 'build_paw55', 'build_paw56', 'build_paw57', 'build_paw58', 'build_paw59', 'build_paw60']
