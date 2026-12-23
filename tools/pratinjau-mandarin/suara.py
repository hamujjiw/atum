"""Rekam klip Mandarin pratinjau lewat Azure Speech dan ukur nadanya. Pakai: python3 suara.py <folder wav>.

Kunci diambil dari AZURE_SPEECH_KEY (di lingkungan awan diisi proxy). Hasil akhirnya suara.json (mp3 base64)."""
import base64
import concurrent.futures as cf
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
import numpy as np
import parselmouth

DI = Path(__file__).parent
KELUAR = Path(sys.argv[1]); KELUAR.mkdir(parents=True, exist_ok=True)
SUARA = {'f': 'zh-CN-XiaoxiaoNeural', 'm': 'zh-CN-YunxiNeural', 'h': 'zh-CN-XiaohanNeural', 'x': 'zh-CN-XiaoyiNeural'}

# kunci: (huruf, sapi) untuk suku tunggal; nadanya dipaksa lewat fonem supaya tidak ditebak dari hurufnya.
NADA = {
    'ma': '妈麻马骂', 'ba': '八拔把爸', 'shu': '书熟鼠树', 'mao': '猫毛卯帽', 'tang': '汤糖躺烫', 'guo': '锅国果过',
    'qing': '轻情请庆', 'fei': '飞肥匪费', 'tu': '秃图土兔', 'wen': '温文吻问', 'yi': '衣姨椅意', 'ji': '鸡急几记',
}
MIRIP = {'pa4': '怕', 'du4': '肚', 'gou3': '狗', 'kou3': '口', 'qi1': '七', 'zhi1': '知', 'chi1': '吃', 'xi1': '西', 'shi1': '师',
         'zi4': '字', 'zhi4': '志', 'si4': '四', 'shi4': '是', 'lu4': '路', 'lv4': '绿', 'xin1': '心', 'xing1': '星'}
KALIMAT = json.loads((DI / 'kalimat.json').read_text())


def tugas():
    for suku, huruf in NADA.items():
        for n, h in enumerate(huruf, 1):
            for s in ('f', 'm') if suku in ('ma', 'ba', 'shu', 'mao', 'tang', 'guo') else ('h', 'x'):
                yield f'{suku}{n}-{s}', s, f'<phoneme alphabet="sapi" ph="{suku} {n}">{h}</phoneme>', n
            if suku == 'ji' and n == 1:
                yield 'ji1-f', 'f', '<phoneme alphabet="sapi" ph="ji 1">鸡</phoneme>', 1
            if suku == 'tu' and n == 4:
                yield 'tu4-f', 'f', '<phoneme alphabet="sapi" ph="tu 4">兔</phoneme>', 4
    for k, h in MIRIP.items():
        for s in ('f', 'x'):
            yield f'{k}-{s}', s, f'<phoneme alphabet="sapi" ph="{k[:-1]} {k[-1]}">{h}</phoneme>', int(k[-1])
    for k in ('ba4', 'ji1', 'tu4'):
        yield f'{k}-x', 'x', f'<phoneme alphabet="sapi" ph="{k[:-1]} {k[-1]}">{dict(ba4="爸", ji1="鸡", tu4="兔")[k]}</phoneme>', int(k[-1])
    for i, teks in enumerate(KALIMAT):
        yield f'k{i}-f', 'f', teks, 0
        yield f'k{i}-m', 'm', teks, 0


def rekam(t):
    nama, s, isi, _ = t
    f = KELUAR / f'{nama}.wav'
    if f.exists():
        return
    laju = '-12%' if t[3] else '-8%'
    ssml = f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-CN"><voice name="{SUARA[s]}"><prosody rate="{laju}">{isi}</prosody></voice></speak>'
    r = urllib.request.Request('https://southeastasia.tts.speech.microsoft.com/cognitiveservices/v1', ssml.encode(), {
        'Ocp-Apim-Subscription-Key': os.environ['AZURE_SPEECH_KEY'], 'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm', 'User-Agent': 'suara'})
    for coba in range(7):
        try:
            f.write_bytes(urllib.request.urlopen(r, timeout=40).read())
            return
        except urllib.error.HTTPError as e:
            if e.code != 429 or coba == 6: raise
            time.sleep(2 + 2 * coba)


def lengkung(f):
    """Tinggi nada (Hz) di tujuh bagian klip, diukur Praat; bagian pertama dan terakhir sering serak, jadi tidak dinilai."""
    p = parselmouth.Sound(str(f)).to_pitch_ac(time_step=.01, pitch_floor=70, pitch_ceiling=480).selected_array['frequency']
    p = p[p > 0]
    return [float(np.median(q)) for q in np.array_split(p, 7)] if len(p) > 13 else []


def cocok(n, c, dasar):
    """Apakah lengkungnya sesuai nada n: selisih dalam semiton terhadap nada tengah suara yang sama."""
    if not c: return False
    st = [12 * np.log2(v / dasar) for v in c][1:6]
    naik, turun, rata = st[-1] - min(st), max(st) - st[-1], float(np.mean(st))
    return {1: max(st) - min(st) < 3.5 and rata > -.5, 2: naik > 2, 3: rata < -1.5 and naik < 5, 4: turun > 3}[n]


if __name__ == '__main__':
    semua = list(tugas())
    with cf.ThreadPoolExecutor(3) as ex: list(ex.map(rekam, semua))
    with cf.ProcessPoolExecutor(3) as ex:
        tn = [t[0] for t in semua if t[3]]
        kurva = dict(zip(tn, ex.map(lengkung, [KELUAR / f'{k}.wav' for k in tn])))
    dasar = {s: float(np.median([v for t in semua if t[3] and t[1] == s for v in kurva[t[0]]])) for s in SUARA}
    dibuang = set()
    print('dasar', {k: round(v) for k, v in dasar.items()}, 'klip', len(semua))
    for t in semua:
        c = kurva.get(t[0])
        if t[3] and t[0].split('-')[0][:-1] in NADA and not cocok(t[3], c, dasar[t[1]]): dibuang.add(t[0])
    print('nadanya kurang jelas, tidak dipakai:', ' '.join(sorted(dibuang)))
    semua = [t for t in semua if t[0] not in dibuang]
    keluar = {}
    def mp3(t):
        f = KELUAR / f'{t[0]}.wav'; o = f.with_suffix('.mp3')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(f), '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-2', '-ac', '1', '-ar', '24000', '-b:a', '40k', str(o)], check=True)
        return t[0], base64.b64encode(o.read_bytes()).decode()
    with cf.ThreadPoolExecutor(4) as ex: keluar = dict(ex.map(mp3, semua))
    (DI / 'suara.json').write_text(json.dumps(keluar))
    print('suara.json', round((DI / 'suara.json').stat().st_size / 1024), 'KB')
