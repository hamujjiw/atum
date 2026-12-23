"""Pemeriksa bunyi ha/he: rekaman dibandingkan dengan suara, bukan dengan teksnya.

Kalimat hiragana kadang dipenggal Azure di tempat yang salah, sehingga は/へ di dalam kata dibaca sebagai partikel
(へやに "e ya ni", はこ "wa ko"). Untuk setiap klip yang katanya berisi は/へ, skrip ini membuat dua rekaman pembanding
dengan suara yang sama: yang benar (kata itu ditulis Katakana atau kanji) dan yang salah (は jadi ワ, へ jadi エ), lalu
mencari bagian klip yang lebih mirip versi salah. Klip yang tidak jelas benar dianggap salah.

Keluaran scripts/voice/ha-he.json: `kirim` (teks -> bacaan yang dikirim ke Azure, dipakai shared.mjs) dan `lulus`
(sidik kunci klip yang bunyinya sudah diperiksa; check-played.mjs gagal kalau ada klip ber-は/へ di luar daftar ini).

Cara pakai (butuh ffmpeg, gcc, numpy, fugashi, unidic-lite, jaconv, AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION), sesudah
npm run voice:
  python3 tools/voice/ha_he.py [--semua]   # hanya klip yang belum lulus, atau semuanya
Kalau ada klip yang salah, bacaannya masuk `kirim`; jalankan lagi npm run voice dan skrip ini sampai "0 salah".
"""
import collections
import ctypes
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import Pool

os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np  # noqa: E402

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import particles  # noqa: E402

OUT = 'scripts/voice/ha-he.json'
CACHE = 'node_modules/.cache/atum-voice-ha-he'
MARK = re.compile(r'[、，。？！?!\s]')
KANJI = re.compile(r'[一-龯々]')
# は di salam memang dibaca "wa".
GREETINGS = ('こんにちは', 'こんばんは')
RATE = 24000
# Selisih terkecil (condong ke versi benar) supaya klip dianggap jelas benar.
MARGIN = 1.0


def hira(text):
    return ''.join(chr(ord(c) - 96) if 'ァ' <= c <= 'ヶ' else c for c in text or '')


def kata(text):
    return ''.join(chr(ord(c) + 96) if 'ぁ' <= c <= 'ゖ' else c for c in text).replace('ヲ', 'オ')


def fingerprint(entry, sent=None):
    """Sidik klip: kunci dan teks yang dikirim, jadi teks kirim yang berubah harus didengar lagi."""
    text = sent or entry['sent'] or entry['base'] or ''
    return hashlib.sha1(f"{entry['key']}|{text}".encode()).hexdigest()[:8]


def lexicon():
    """Kata kurikulum yang bacaannya berisi は/へ, dan ejaan kanjinya (母 untuk はは)."""
    words, spellings = set(), collections.defaultdict(collections.Counter)

    def add(kana, written=(), weight=1):
        if re.search('[、。？！]', (kana or '').strip('、。？！')):
            return
        kana = re.sub(r'[〜~、。？！\s]', '', hira(kana))
        if not re.fullmatch('[ぁ-ゖー]{2,14}', kana) or not re.search('[はへ]', kana) or 'を' in kana:
            return
        if re.search('(?:[でにとのらうもが]|まず|じつ|ある[い]|また|もしく|こんにち|こんばん)は$|へ$', kana) and kana != 'はは':
            return
        if re.match('はもとより|はおろか|はさておき|はべつとして|わけには', kana):  # Pola yang diawali partikel.
            return
        words.add(kana)
        for spelling in written:
            if spelling and KANJI.search(spelling) and not re.search('[A-Za-z〜~、。？！0-9]', spelling):
                spellings[kana][spelling] += weight

    def walk(node):
        if isinstance(node, list):
            for value in node:
                walk(value)
        elif isinstance(node, dict):
            jp = node.get('jp')
            if isinstance(jp, str):
                add(jp, node.get('spellings') or [], 5)
                if isinstance(node.get('kanji'), str):
                    add(jp, [node['kanji']])
            for field in ('kana', 'reading', 'audioText'):
                if isinstance(node.get(field), str):
                    add(node[field], [jp] if field == 'kana' and isinstance(jp, str) else [])
            for value in node.values():
                walk(value)

    for path in ['content/items.json', 'content/glossary.json', 'content/kotoba-n3.json',
                 *sorted(glob.glob('content/paw-*.json'))]:
        with open(path, encoding='utf8') as file:
            walk(json.load(file))
    words.add('はいけい')  # をはいけいに
    return words, spellings


WORDS, SPELLINGS = lexicon()
STARTS = {word for word in WORDS if word[0] in 'はへ'}


# Potongan yang diawali partikel walau huruf berikutnya kebetulan membentuk kata (は + しずか, bukan はし + ずか).
LEADING = re.compile(
    'は(?:いつ|いく|いけません|いいです|いかが|くじ|くもり|ここ|こと|この|これ|こない|しけん|しげん|しずか|しまって|じゅう|たか|たべ|'
    'ちゅうか|ちょっと|なに|はじまり|はやく|まんが|やすい|やすみ|やまだ|やまほど|らいしゅう|だれ|ねむ|わ|でんしゃ|とも|とお|げんき|'
    'げつ|す[ぐこい]|ごは|ない|なん|に[ひほ])|へ(?:い[くきっからこ]|いけ|かえ|き[またて]|くる|でか|なん|どう|すす|の$|も$|は)')


def leading_particle(text):
    """Potongan sesudah isian (はどこですか, へいきます) diawali partikel, bukan kata."""
    if LEADING.match(text):
        return True
    return text[0] == 'は' and text != 'はで' and not any(text.startswith(word) for word in STARTS)


def mecab_reads(written, kana):
    return ''.join(hira(w.feature.kana if w.feature.kana not in (None, '*') else w.surface)
                   for w in particles.tagger(written)) == kana


def variants(base, key):
    """Bacaan kandidat: (dengan Katakana, dengan kanji atau None, ada kata ber-は/へ). Huruf lain tidak berubah."""
    letters = [(i, c) for i, c in enumerate(base) if not MARK.match(c)]
    text = ''.join(c for _, c in letters)
    chars = list(base)
    # はい、いつもです: yang berjeda sesudah はい adalah jawaban, bukan partikel.
    answer = re.match(r'はい[、，。]', base)
    if text and text[0] in 'はへ' and not answer and leading_particle(text):
        chars[letters[0][0]] = 'わ' if text[0] == 'は' else 'え'
        text = chars[letters[0][0]] + text[1:]
    skip = {m.end() - 1 for word in GREETINGS for m in re.finditer(word, text)}
    # はい yang berdiri sendiri sebagai jawaban tidak pernah dipenggal.
    skip |= {n for n, (i, _) in enumerate(letters) if re.match(r'はい(?:[、，。？！]|$)', base[i:])
             and (n == 0 or letters[n - 1][0] < i - 1)}
    spans, used = [], set()
    for at, char in enumerate(text):
        if char not in 'はへ' or at in skip or at in used:
            continue
        best = None
        for start in range(max(0, at - 7), at + 1):
            for end in range(min(len(text), start + 12), max(at, start + 1), -1):
                if text[start:end] in WORDS and (best is None or end - start > best[1] - best[0]):
                    best = (start, end)
        if best is None:
            tail = re.match('[はへ][ぁ-ゖー]{0,3}?(?=[をがにでわもの]|$)', text[at:])
            best = (at, at + (tail.end() if tail else min(3, len(text) - at)))
        spans.append(best)
        used |= set(range(*best))
    if not spans:
        return ''.join(chars), None, False
    plain = re.sub(r'^slow:', '', key).split('|', 1)[-1]
    sources = [plain, *particles.WRITTEN.get(re.sub(MARK, '', hira(plain)), [])]
    swaps = {}
    for start, end in spans:
        word = text[start:end]
        options = [s for s in SPELLINGS.get(word, {}) if mecab_reads(s, word)]
        inside = [s for s in options if any(s in source for source in sources)]
        pick = inside[0] if inside else (options[0] if len(options) == 1 else None)
        contiguous = letters[end - 1][0] - letters[start][0] == end - start - 1
        # Kata yang ternyata awal kata lain (はち + ゅう) atau akar kata kerja (羽 + ました) tetap Katakana.
        broken = pick and (re.match('[ゃゅょっー]', text[end:])
                           or (KANJI.match(pick[-1]) and re.match('ま[すしせ]|[たてる]', text[end:])))
        if pick and contiguous and not broken:
            swaps[start] = (end, pick)
    katakana = list(chars)
    for start, end in spans:
        for n in range(start, end):
            katakana[letters[n][0]] = kata(text[n])
    if not swaps:
        return ''.join(katakana), None, True
    written, n, until = [], 0, 0
    for char in katakana:
        if MARK.match(char):
            written.append(char)
            continue
        if n in swaps:
            written.append(swaps[n][1])
            until = swaps[n][0]
        if n >= until:
            written.append(char)
        n += 1
    return ''.join(katakana), ''.join(written), True


def as_wrong(text):
    return text.replace('ハ', 'ワ').replace('ヘ', 'エ')


def opposite(item):
    """Versi salah: kata dibaca wa/e, atau partikel pembuka dibaca ha/he."""
    text = item['katakana']
    if item['word']:
        return as_wrong(text)
    return re.sub('[わえ]', lambda m: 'ハ' if m.group() == 'わ' else 'ヘ', text, count=1)


def ssml_of(text, slow):
    """Sama dengan `spoken` di shared.mjs."""
    comma, stop, mark = (750, 950, 850) if slow else (300, 600, 500)
    lead = re.match(r'[、，。？！\s]*', text).end()
    trail = re.search(r'[、，。？！\s]*$', text).start()
    out = []
    for at, char in enumerate(text):
        if at < lead or at >= trail or (char == '、' and slow):
            out.append(char)
        elif char in '、，':
            out.append(f'<break time="{comma}ms"/>')
        elif char == '。':
            out.append(f'<break time="{stop}ms"/>')
        elif char in '？！':
            out.append(f'{char}<break time="{mark}ms"/>')
        else:
            out.append(char)
    return ''.join(out)


def reference(job):
    voice, text, slow = job
    return f"{CACHE}/{hashlib.sha1(f'{voice}|{ssml_of(text, slow)}|{slow}'.encode()).hexdigest()}.npy"


def synthesize(voice, slow, items):
    body = ('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ja-JP">'
            f'<voice name="{voice}"><prosody rate="{0.75 if slow else 1}">'
            + '<break time="2500ms"/>'.join(f'<s>{ssml_of(text, slow)}</s>' for text in items)
            + '</prosody></voice></speak>')
    url = f"https://{os.environ['AZURE_SPEECH_REGION']}.tts.speech.microsoft.com/cognitiveservices/v1"
    for attempt in range(9):
        request = urllib.request.Request(url, body.encode(), {
            'Ocp-Apim-Subscription-Key': os.environ['AZURE_SPEECH_KEY'],
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm',
            'User-Agent': 'atum-voice'})
        try:
            data = urllib.request.urlopen(request, timeout=60).read()
            return np.frombuffer(data[data.find(b'data') + 8:], np.int16)
        except urllib.error.HTTPError as error:
            if error.code in (401, 403):
                raise
            time.sleep(float(error.headers.get('retry-after') or min(2 ** attempt, 15)))
        except OSError:
            time.sleep(2)
    raise RuntimeError('Azure tidak menjawab')


def split(samples):
    """Potong rekaman satu kelompok di hening panjang antarteks."""
    frames = np.abs(samples[:len(samples) // 240 * 240].reshape(-1, 240)).max(1) > 130
    parts, start, quiet = [], None, 0
    for i, loud in enumerate(frames):
        if loud:
            start = i if start is None else start
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet >= 140:
                parts.append(samples[start * 240:(i - quiet + 1) * 240])
                start = None
    if start is not None:
        parts.append(samples[start * 240:])
    return parts


def record(batch):
    voice, _, slow = batch[0]
    parts = split(synthesize(voice, slow, [job[1] for job in batch]))
    if len(parts) != len(batch):
        if len(batch) > 1:
            half = len(batch) // 2
            record(batch[:half])
            record(batch[half:])
            return
        parts = [np.concatenate(parts)]
    for job, part in zip(batch, parts):
        np.save(reference(job), part)


def record_all(jobs):
    os.makedirs(CACHE, exist_ok=True)
    batches = []
    for job in sorted(job for job in set(jobs) if not os.path.exists(reference(job))):
        last = batches[-1] if batches else None
        if last and (last[0][0], last[0][2]) == (job[0], job[2]) and len(last) < 14:
            last.append(job)
        else:
            batches.append([job])
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(record, batches))


C_DTW = r'''
#include <stdlib.h>
#define c(i,j) C[(size_t)(i)*(Q+1)+(j)]
void dtw(const float*D,int N,int Q,float*out){
  float*C=malloc(sizeof(float)*(size_t)(N+1)*(Q+1)),*n=calloc((size_t)N,sizeof(float));
  for(int i=0;i<=N;i++)for(int j=0;j<=Q;j++)c(i,j)=1e9; c(0,0)=0;
  for(int i=0;i<N;i++)for(int j=0;j<Q;j++){float m=c(i,j);if(c(i,j+1)<m)m=c(i,j+1);if(c(i+1,j)<m)m=c(i+1,j);c(i+1,j+1)=m+D[(size_t)i*Q+j];}
  for(int k=0;k<N;k++)out[k]=0;
  for(int i=N,j=Q;i>0&&j>0;){out[i-1]+=D[(size_t)(i-1)*Q+j-1];n[i-1]+=1;
    float a=c(i-1,j-1),b=c(i-1,j),d=c(i,j-1);if(a<=b&&a<=d){i--;j--;}else if(b<=d)i--;else j--;}
  for(int k=0;k<N;k++)if(n[k]>0)out[k]/=n[k]; free(C);free(n);}
'''


def load_dtw():
    os.makedirs(CACHE, exist_ok=True)
    source, library = f'{CACHE}/dtw.c', os.path.abspath(f'{CACHE}/dtw.so')
    if not os.path.exists(library):
        with open(source, 'w') as file:
            file.write(C_DTW)
        subprocess.run(['gcc', '-O3', '-shared', '-fPIC', source, '-o', library], check=True, capture_output=True)
    return ctypes.CDLL(library)


def mel_filters():
    hz, scale = np.linspace(0, RATE / 2, 257), np.linspace(*[2595 * np.log10(1 + f / 700) for f in (80, 9500)], 30)
    centres = 700 * (10 ** (scale / 2595) - 1)
    return np.array([np.clip(np.minimum((hz - centres[i]) / (centres[i + 1] - centres[i]),
                                        (centres[i + 2] - hz) / (centres[i + 2] - centres[i + 1])), 0, None)
                     for i in range(28)])


MEL = mel_filters()


def features(samples):
    x = samples.astype(float) / 32768
    loud = np.nonzero(np.abs(x) > 0.004)[0]
    x = x[loud[0]:loud[-1] + 1] if len(loud) else x
    x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * 0.1
    frames = np.arange(0, max(1, len(x) - 512), 192)[:, None] + np.arange(512)
    spectrum = np.abs(np.fft.rfft(x[np.minimum(frames, len(x) - 1)] * np.hanning(512))) ** 2
    return np.log(spectrum @ MEL.T + 1e-3)


def distances(a, b):
    """Jarak tiap potongan `a` ke pasangannya di `b` sesudah waktunya disejajarkan."""
    grid = np.sqrt(np.maximum((a ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * a @ b.T, 0) / a.shape[1])
    grid = np.ascontiguousarray(grid, np.float32)
    out = np.zeros(len(a), np.float32)
    pointer = ctypes.c_void_p
    DTW.dtw(grid.ctypes.data_as(pointer), *grid.shape, out.ctypes.data_as(pointer))
    return out


def leaning(clip, right, wrong):
    """Positif: ada bagian yang lebih mirip versi salah daripada bagian mana pun mirip versi benar."""
    gap = np.convolve(distances(clip, right) - distances(clip, wrong), np.ones(8) / 8, 'same')
    return float(gap.max() + gap.min())


DTW = None
CLIPS = {}


def clip_samples(key):
    pack, start, size = CLIPS[key][:3]
    with open(f'src/assets/voice/voice-{pack}.bin', 'rb') as file:
        file.seek(start)
        data = file.read(size)
    decoded = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 's16le', '-ac', '1', '-ar', str(RATE), '-'],
                             input=data, capture_output=True, check=True)
    return np.frombuffer(decoded.stdout, np.int16)


def judge(item):
    """Mengembalikan (klip, alasan salah atau None, bunyi versi kanji)."""
    load = lambda text: features(np.load(reference((item['voice'], text, item['slow']))))  # noqa: E731
    clip, katakana = features(clip_samples(item['key'])), load(item['katakana'])
    if item['sent'] == item['katakana']:
        # Yang dikirim sudah tidak bisa salah baca (Katakana, atau partikel pembuka ditulis わ/え); klipnya cukup dipastikan
        # memang rekaman teks itu, yaitu tidak condong ke versi salah di bagian mana pun.
        score = leaning(clip, katakana, load(opposite(item)))
        return item, None if score < 0 else f'{score:.2f}', None
    if not item['word']:
        return item, 'belum direkam ulang', None
    wrong = load(as_wrong(item['katakana']))
    score, kanji = leaning(clip, katakana, wrong), None
    if item['kanji']:
        written = load(item['kanji'])
        kanji = leaning(written, katakana, wrong)
        score = min(score, leaning(clip, written, wrong))
    return item, None if score <= -MARGIN else f'{score:.2f}', kanji


def main():
    global DTW, CLIPS
    listing = json.loads(subprocess.run(['node', 'scripts/voice/ha-he-list.mjs'], capture_output=True, check=True).stdout)
    with open('src/assets/voice/index.json', encoding='utf8') as file:
        CLIPS = json.load(file)['clips']
    state = {'kirim': {}, 'lulus': []}
    if os.path.exists(OUT):
        with open(OUT, encoding='utf8') as file:
            state = json.load(file)
    keys = {fingerprint(entry) for entry in listing}
    passed = set() if '--semua' in sys.argv else set(state['lulus']) & keys
    items = []
    for entry in listing:
        if fingerprint(entry) in passed or entry['key'] not in CLIPS:
            continue
        katakana, kanji, word = variants(entry['base'], entry['key']) if entry['base'] else (None, None, False)
        # Kata tunggal yang memang sudah dikirim dalam Katakana, dan teks yang は/へ-nya hanya partikel.
        if katakana == entry['base']:
            passed.add(fingerprint(entry))
            continue
        items.append({**entry, 'katakana': katakana, 'kanji': kanji, 'word': word})
    print(f'{len(items)} klip perlu didengar, {len(passed)} sudah lulus')
    record_all([(i['voice'], text, i['slow']) for i in items
                for text in (i['katakana'], opposite(i), i['kanji']) if text])
    DTW = load_dtw()
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        results = list(pool.imap_unordered(judge, items, 8))
    wrong = [result for result in results if result[1]]
    passed |= {fingerprint(item) for item, reason, _ in results if not reason}
    chosen = {}
    for item, _, kanji in wrong:
        # Versi kanji nadanya lebih alami, jadi dipakai kalau bunyinya sendiri jelas benar di semua suara.
        natural = kanji is not None and kanji <= -MARGIN and item['sent'] != item['kanji']
        reading = item['kanji'] if natural else item['katakana']
        if chosen.get(item['text']) != item['katakana']:
            chosen[item['text']] = reading
    for item, reason, _ in wrong[:40]:
        print(f"{reason:>8}", item['key'][:50], '->', chosen[item['text']][:50])
    # Bacaan yang berganti merekam ulang semua klip teks itu, jadi semuanya harus didengar lagi.
    changed = {text for text, reading in chosen.items() if state['kirim'].get(text) != reading}
    passed -= {fingerprint(entry) for entry in listing if entry['text'] in changed}
    readings = {**state['kirim'], **chosen}
    texts = {entry['text'] for entry in listing}
    state = {'kirim': {text: readings[text] for text in sorted(readings) if text in texts}, 'lulus': sorted(passed)}
    with open(OUT, 'w', encoding='utf8') as file:
        json.dump(state, file, ensure_ascii=False, indent=0)
        file.write('\n')
    print(f'{len(wrong)} salah atau tidak jelas ({len(chosen)} teks), {len(passed)} lulus')
    return 1 if wrong else 0


if __name__ == '__main__':
    sys.exit(main())
