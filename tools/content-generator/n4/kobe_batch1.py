"""Agregator Kota 4 Kobe N4 tahap awal: `paw-61` s.d. `paw-76` (Pemetaan tahap 1 sampai 8; 61–68 dulu 53 sampai 60, docs/Rancangan_N4_48_Paw_atum.md)."""
from n4.batch3 import build_okayama_all
from n4.common import attach_n4_sessions
from n4.paw61 import build_paw61
from n4.paw62 import build_paw62
from n4.paw63 import build_paw63
from n4.paw64 import build_paw64
from n4.paw65 import build_paw65
from n4.paw66 import build_paw66
from n4.paw67 import build_paw67
from n4.paw68 import build_paw68
from n4.paw69 import build_paw69
from n4.paw70 import build_paw70
from n4.paw71 import build_paw71
from n4.paw72 import build_paw72
from n4.paw73 import build_paw73
from n4.paw74 import build_paw74
from n4.paw75 import build_paw75
from n4.paw76 import build_paw76

# Kobe: L04 (pilih kalimat Jepang dari artinya) didahulukan supaya porsinya per Paw paling sedikit 12%
# (pengecualian N4-lebih-banyak-membaca, keputusan pemilik 29 November 2026).
KOBE_ROLES = {
    'recognize': ['L03', 'L06', 'L04', 'L02', 'L09', 'L05', 'L03w'],
    'mix': ['L06', 'L04', 'L02', 'L09', 'L03', 'L07', 'L03w', 'L04w', 'L02w', 'L05'],
    'any': ['L04', 'L03', 'L02', 'L06', 'L09', 'L07', 'L05', 'L02j', 'L03w', 'L04w', 'L02w', 'L02wj'],
}


def build_kobe_batch1(with_sessions=True, assume_clips=True):
    """Bangun Paw 61–68 Kobe di atas kamus penuh Okayama (`paw-37`..`paw-52`)."""
    okayama = build_okayama_all(with_sessions=False, assume_clips=assume_clips)
    paws = [
        build_paw61(),
        build_paw62(),
        build_paw63(),
        build_paw64(),
        build_paw65(),
        build_paw66(),
        build_paw67(),
        build_paw68(),
        build_paw69(),
        build_paw70(),
        build_paw71(),
        build_paw72(),
        build_paw73(),
        build_paw74(),
        build_paw75(),
        build_paw76(),
    ]
    if with_sessions:
        attach_n4_sessions(paws, assume_clips=assume_clips, prior_paws=okayama, roles=KOBE_ROLES)
    return paws


__all__ = ['build_kobe_batch1', 'build_paw61', 'build_paw62', 'build_paw63', 'build_paw64', 'build_paw65', 'build_paw66', 'build_paw67', 'build_paw68', 'build_paw69', 'build_paw70', 'build_paw71', 'build_paw72', 'build_paw73', 'build_paw74', 'build_paw75', 'build_paw76']
