"""Pembangun Buku JFT (docs/Rancangan_JFT_atum.md bagian 5): satu bab PDF per situasi, 12 kata baru per bab.

Tulisan Jepang di bagian belajar memakai penanda `{漢字|かな}` untuk furigana dan spasi antarkata seperti di tesnya.
Bacaan kananya diturunkan dari penanda itu, jadi suara dan tulisan tidak bisa berbeda. Soal gaya JFT memakai aturan
yang sama dengan contoh soal di aplikasi (tools/content-generator/jft.py): tanpa furigana dan hanya kanji Paw 1 sampai 96.
"""
import base64
import functools
import html
import json
import os
import random
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'content-generator'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'buku-paw'))

import jft  # noqa: E402
from ulang import ULANG
from bukukit import _font, qr  # noqa: E402
from n5exam import load_paws  # noqa: E402

SITE = 'https://atum.pet'
TOTAL = 16
LABEL_MAX = 32
RUBY = re.compile(r'\{([^{}|]+)\|([^{}|]+)\}')
KANJI = re.compile(r'[㐀-鿿々]')
LATIN = re.compile(r'[A-Za-z]')
JP_RUN = re.compile(r'(?:\{[^{}|]+\|[^{}|]+\}|[぀-ヿ㐀-鿿々〆ー、。＋〜！？（）]+)(?:[ 　]?(?:\{[^{}|]+\|[^{}|]+\}|[぀-ヿ㐀-鿿々〆ー、。＋〜！？（）]+))*')
NAMES = {'ace': 'エース', 'miko': 'ミコ', 'mochi': 'モチ', 'atum': 'アトム'}
DAYS = ['Hari 1', 'Hari 2', 'Hari 3', 'Hari 4']
LETTERS = 'ABCD'


def kana(text):
    return RUBY.sub(r'\2', text)


def plain(text):
    return RUBY.sub(r'\1', text)


def esc(text):
    return html.escape(text, quote=False)


def ruby(text):
    out, at = [], 0
    for match in RUBY.finditer(text):
        out.append(esc(text[at:match.start()]))
        out.append(f'<ruby>{esc(match[1])}<rt>{esc(match[2])}</rt></ruby>')
        at = match.end()
    out.append(esc(text[at:]))
    return ''.join(out)


def jp(text, cls=''):
    return f'<span class="jp {cls}" lang="ja">{ruby(text)}</span>'


def rich(text):
    """Kalimat Indonesia yang berisi potongan Jepang."""
    out, at = [], 0
    for match in JP_RUN.finditer(text):
        out.append(esc(text[at:match.start()]))
        out.append(jp(match[0]))
        at = match.end()
    out.append(esc(text[at:]))
    return re.sub(r'\*([^*]+)\*', r'<b>\1</b>', ''.join(out))


class Kata:
    def __init__(self, word, id_, en, contoh, contoh_id, contoh_en):
        self.word, self.id, self.en = word, id_, en
        self.contoh, self.contoh_id, self.contoh_en = contoh, contoh_id, contoh_en
        self.kana, self.kanji = kana(word), plain(word)


class Hari:
    """Tiga kata baru dan dua kalimat isian; jawaban isian ditandai 【】 di kalimatnya."""

    def __init__(self, judul, kata, isian):
        self.judul, self.kata, self.isian = judul, kata, isian


class Ungkapan:
    def __init__(self, jp_, id_, en, kapan):
        self.jp, self.id, self.en, self.kapan = jp_, id_, en, kapan


class Teks:
    """Papan, memo, pesan, atau tabel. `isi`: baris teks, atau (kiri, kanan) untuk baris tabel."""

    def __init__(self, jenis, konteks, judul, isi, tanya, catatan=''):
        self.jenis, self.konteks, self.judul, self.isi = jenis, konteks, judul, isi
        self.tanya, self.catatan = tanya, catatan


def soal(kind, choices, keys, why, text='', mark=None, passage=None, ask=None, audio=None):
    """Bentuknya sama dengan jft.soal; pilihan soal mendengar berupa keterangan dalam bahasa Indonesia."""
    if kind in jft.LISTENING:
        choices = [(str(i), jft.dua(label, label)) for i, label in enumerate(choices)]
    two = jft.dua(ask, ask) if ask else None
    return jft.soal(kind, choices, [1], keys, jft.dua(why, why), text=text, mark=mark, passage=passage, ask=two,
                    audio=audio, picture='📦' if kind == 'artiKata' else None, look=two if kind == 'artiKata' else None)


class Bab:
    def __init__(self, nomor, judul, judul_en, tema, cando, bisa, paw, hari, ungkapan, dialog, teks, giliran, soal, kucing='atum'):
        self.nomor, self.judul, self.judul_en, self.tema, self.cando = nomor, judul, judul_en, tema, cando
        self.bisa, self.hari, self.ungkapan = bisa, hari, ungkapan
        self.paw = [(n, ULANG[n]) for n in paw]
        self.dialog, self.teks, self.giliran, self.soal, self.kucing = dialog, teks, giliran, soal, kucing

    @property
    def id(self):
        return f'jft-{self.nomor:02d}'

    @property
    def kata(self):
        return [word for day in self.hari for word in day.kata]

    # Semua tulisan Jepang di bagian belajar, untuk pemeriksaan.
    def learning_texts(self):
        for word in self.kata:
            yield word.word
            yield word.contoh
        for day in self.hari:
            for sentence, _ in day.isian:
                yield sentence
        for item in self.ungkapan:
            yield item.jp
        for _, line, _, _ in self.dialog['baris']:
            yield line
        for text in self.teks:
            yield text.judul
            for row in text.isi:
                yield from row if isinstance(row, tuple) else (row,)
        yield self.giliran[1]

    def question_texts(self):
        for q in self.soal:
            yield q['text']
            yield q['passage'] or ''
            if not q['labels']:
                yield from q['choices']
            for _, line in q['audio'] or []:
                yield line

    def questions(self):
        """Soal dengan urutan pilihan yang diacak tetap: (soal, pilihan tampil, nomor jawaban)."""
        rng = random.Random(self.id)
        previous = []
        for q in self.soal:
            labels = [label['id'] for label in q['labels']] if q['labels'] else q['choices']
            order = list(range(len(labels)))
            rng.shuffle(order)
            # Jawaban tidak boleh tiga kali berturut-turut di huruf yang sama.
            while len(previous) > 1 and previous[-1] == previous[-2] == order.index(0):
                rng.shuffle(order)
            previous.append(order.index(0))
            yield q, [labels[i] for i in order], order.index(0)


@functools.lru_cache(maxsize=1)
def known():
    taught, words = load_paws(jft.LAST_PAW)
    return taught, words, set().union(*words.values())


@functools.lru_cache(maxsize=None)
def paw_title(number):
    with open(os.path.join(ROOT, 'content', f'paw-{number:02d}.json'), encoding='utf-8') as f:
        return json.load(f)['title']['id']


SECTION_PLAN = {'kosakata': 3, 'percakapan': 3, 'mendengar': 3, 'membaca': 3}
SECTION_NAME = {'kosakata': 'Huruf dan kosakata', 'percakapan': 'Percakapan dan ungkapan', 'mendengar': 'Mendengar',
                'membaca': 'Membaca'}
SHAPE = [('Huruf dan kosakata', 'arti kata, bacaan kanji, pilih kanji'), ('Percakapan dan ungkapan', 'tata bahasa, ungkapan'),
         ('Mendengar', 'obrolan, layanan, pengumuman'), ('Membaca', 'pesan pendek, papan, jadwal')]
SECTION_OF = {kind: section for section, kinds in jft.SECTIONS for kind in kinds}


def check(bab, earlier):
    """`earlier`: bab-bab sebelumnya, untuk kata yang boleh muncul lagi dan yang wajib diulang."""
    problems = []
    taught, words, vocabulary = known()
    where = bab.id
    old = {word.kana for previous in earlier for word in previous.kata}
    mine = [word.kana for word in bab.kata]
    if len(bab.hari) != 4 or any(len(day.kata) != 3 or len(day.isian) != 2 for day in bab.hari):
        problems.append(f'{where}: harus 4 hari, masing-masing 3 kata dan 2 isian')
    if len(set(mine)) != len(mine):
        problems.append(f'{where}: ada kata kembar')
    for word in bab.kata:
        if word.kana in vocabulary:
            problems.append(f'{where}: {word.kana} sudah diajarkan di Paw')
        if word.kana in old:
            problems.append(f'{where}: {word.kana} sudah ada di bab sebelumnya')
    for text in bab.learning_texts():
        bare = RUBY.sub('', text)
        if KANJI.search(bare):
            problems.append(f'{where}: kanji tanpa furigana di {text}')
        if LATIN.search(text):
            problems.append(f'{where}: huruf Latin di {text}')
        if '・' in text or '…' in text:
            problems.append(f'{where}: tanda titik tengah atau elipsis di {text}')
        if any(KANJI.search(reading) for _, reading in RUBY.findall(text)):
            problems.append(f'{where}: bacaan berisi kanji di {text}')
    for text in bab.teks:
        if text.jenis not in ('papan', 'formulir') and any(isinstance(row, tuple) for row in text.isi):
            problems.append(f'{where}: baris tabel hanya untuk papan dan formulir, bukan {text.jenis}')
    day_words = []
    for number, day in enumerate(bab.hari, 1):
        day_words += [plain(word.word) for word in day.kata]
        for sentence, meaning in day.isian:
            if len(re.findall(r'【[^】]+】', sentence)) != 1 or not meaning:
                problems.append(f'{where} hari {number}: isian butuh satu 【】 dan arti: {sentence}')
    for q_number, q in enumerate(bab.soal, 1):
        keys = [key for key in q['keys'] if key not in mine and key not in old]
        found = jft.check({**q, 'keys': keys}, f'{where} soal {q_number} ({q["kind"]})', taught, words)
        # Batas 18 huruf hanya untuk gambar di aplikasi; di kertas pilihannya boleh sampai LABEL_MAX.
        problems += [problem for problem in found if 'keterangan gambar' not in problem]
        if q['labels'] and any(len(label['id']) > LABEL_MAX for label in q['labels']):
            problems.append(f'{where} soal {q_number}: pilihan lebih dari {LABEL_MAX} huruf')
        for kind_text in [q['text'], q['passage'] or '', *(q['choices'] if not q['labels'] else [])]:
            if '{' in kind_text:
                problems.append(f'{where} soal {q_number}: soal tidak memakai furigana')
    kinds = [SECTION_OF[q['kind']] for q in bab.soal]
    if kinds != [section for section, count in SECTION_PLAN.items() for _ in range(count)]:
        problems.append(f'{where}: susunan soal harus 3 per bagian, berurutan')
    # Kata baru harus dipakai lagi di luar contohnya, dan kata bab sebelumnya muncul kembali.
    uses = [kana(re.sub('[【】]', '', s)) for day in bab.hari for s, _ in day.isian]
    uses += [kana(item.jp) for item in bab.ungkapan] + [kana(line) for _, line, _, _ in bab.dialog['baris']]
    uses += [kana(cell) for text in bab.teks for row in [text.judul, *text.isi]
             for cell in (row if isinstance(row, tuple) else (row,))]
    uses += list(bab.question_texts()) + [word.contoh and kana(word.contoh) for word in bab.kata]
    joined = [re.sub(r'[ 　]', '', text) for text in uses]
    for word in bab.kata:
        stem = word.kana[:-1] if word.id.startswith('*') or word.kana[-1] in 'るうくすむぶつぐぬ' else word.kana
        written = plain(word.word)[:-1] if stem != word.kana else plain(word.word)
        count = sum(stem in text or written in text for text in joined)
        if count < 3:
            problems.append(f'{where}: {word.kana} hanya muncul {count} kali, minimal 3 termasuk contohnya')
    if earlier:
        again = {word.kana for previous in earlier for word in previous.kata
                 if any(word.kana in text or plain(word.word) in text for text in joined)}
        if len(again) < min(3, len(earlier) * 2):
            problems.append(f'{where}: baru {len(again)} kata bab sebelumnya yang muncul lagi, minimal 3')
    if len(bab.paw) < 3 or any(not 1 <= n <= jft.LAST_PAW for n, _ in bab.paw):
        problems.append(f'{where}: butuh minimal 3 Paw dari 1 sampai {jft.LAST_PAW}')
    return problems


# ---------- tampilan ----------

@functools.lru_cache(maxsize=None)
def cat(name):
    with open(os.path.join(HERE, 'kucing', f'{name}.png'), 'rb') as f:
        return 'data:image/png;base64,' + base64.b64encode(f.read()).decode()


def picture(name, cls=''):
    return f'<img class="{cls}" src="{cat(name)}" alt="">'


def listen(bab, anchor, label):
    url = f'{SITE}/dengar/{bab.id}' + (f'#{anchor}' if anchor else '')
    return f'<div class="qrbox">{qr(url)}<span>{esc(label)}</span></div>'


def word_card(word):
    return (f'<div class="word"><div class="wjp">{jp(word.word)}</div><div class="wid">{esc(word.id)}</div>'
            f'<div class="wex">{jp(word.contoh)}<small>{esc(word.contoh_id)}</small></div>'
            f'<div class="wline"></div></div>')


def day_block(bab, index, keys):
    day = bab.hari[index]
    bank = [plain(w.word) for w in day.kata]
    rows, answers = [], []
    for sentence, meaning in day.isian:
        answer = re.search(r'【([^】]+)】', sentence)[1]
        if plain(answer) not in bank:
            bank.append(plain(answer))
            source = answer
        answers.append(answer)
        shown = sentence.replace(f'【{answer}】', '【】')
        left, right = shown.split('【】')
        rows.append(f'<li>{jp(left)}<span class="gap"></span>{jp(right)}<small>{esc(meaning)}</small></li>')
    forms = {plain(w.word): w.word for w in day.kata}
    for answer in answers:
        forms.setdefault(plain(answer), answer)
    order = list(forms)
    random.Random(f'{bab.id}-{index}').shuffle(order)
    chips = ''.join(f'<span class="chip">{jp(forms[key])}</span>' for key in order)
    keys.append((f'Isian {DAYS[index].lower()}', [jp(answer) for answer in answers]))
    return (f'<section class="day"><div class="dayhead"><span class="daytag">{DAYS[index]}</span><h3>{esc(day.judul)}</h3></div>'
            f'<div class="words">{"".join(word_card(w) for w in day.kata)}</div>'
            f'<div class="fill"><div class="bank"><b>Isi pakai kata ini</b>{chips}</div><ol>{"".join(rows)}</ol></div></section>')


def realia(text):
    if any(isinstance(row, tuple) for row in text.isi):
        rows = ''.join('<tr>' + ''.join(f'<td>{jp(cell)}</td>' for cell in row) + '</tr>' if isinstance(row, tuple)
                       else f'<tr><td colspan="9" class="full">{jp(row)}</td></tr>' for row in text.isi)
        body = f'<table>{rows}</table>'
    else:
        body = ''.join(f'<p>{jp(row)}</p>' for row in text.isi)
    return f'<div class="real {text.jenis}"><div class="rtitle">{jp(text.judul)}</div>{body}</div>'


def question_block(bab, keys):
    out, last, key_rows = [], None, []
    for number, (q, choices, answer) in enumerate(bab.questions(), 1):
        section = SECTION_OF[q['kind']]
        if section != last:
            if last:
                out.append('</div></div><div class="page half">' if section == 'mendengar' else '</div>')
            extra = listen(bab, 'soal', 'Putar rekaman, maksimal 2 kali.') if section == 'mendengar' else ''
            out.append(f'<div class="part {section}"><div class="parthead"><h3>{SECTION_NAME[section]}</h3>{extra}</div>')
            last = section
        body = ''
        if q['ask']:
            body += f'<div class="ask">{rich(q["ask"]["id"])}</div>'
        gap = '<span class="gap small"></span>'
        if q['text']:
            shown = esc(q['text']).replace('（　）', gap)
            if q['mark']:
                shown = shown.replace(esc(q['mark']), f'<u>{esc(q["mark"])}</u>', 1)
            body += f'<div class="qtext jp" lang="ja">{shown}</div>'
        if q['passage']:
            lines = ''.join(f'<p>{esc(line).replace("（　）", gap)}</p>' for line in q['passage'].split('\n'))
            body += f'<div class="passage jp" lang="ja">{lines}</div>'
        native = bool(q['labels'])
        long = max(map(len, choices)) > (16 if native else 9)
        options = ''.join(
            f'<li><b>{LETTERS[i]}</b><span class="{"" if native else "jp"}"{"" if native else " lang=ja"}>{esc(choice)}</span></li>'
            for i, choice in enumerate(choices))
        out.append(f'<div class="q"><span class="qn">{number}</span><div class="qb">{body}'
                   f'<ul class="opts{" long" if long else ""}">{options}</ul></div></div>')
        key_rows.append((number, LETTERS[answer], q))
    out.append('</div>')
    return ''.join(out), key_rows


def build(bab):
    keys = []
    days = [day_block(bab, i, keys) for i in range(4)]
    goals = ''.join(f'<li>{esc(goal)}</li>' for goal in bab.bisa)
    paws = ''.join(f'<li><b>Paw {n}</b><span>{rich(why)}</span></li>' for n, why in bab.paw)
    plan = [*[(DAYS[i], bab.hari[i].judul) for i in range(4)], ('Hari 5', 'Percakapan, bacaan, dan latihan JFT')]
    steps = ''.join(f'<li><b>{day}</b><span>{esc(what)}</span><i></i></li>' for day, what in plan)
    phrases = ''.join(f'<div class="phrase"><div>{jp(u.jp)}<small>{esc(u.id)}</small></div><span>{rich(u.kapan)}</span></div>'
                      for u in bab.ungkapan)
    who = []
    for speaker, *_ in bab.dialog['baris']:
        if speaker not in who:
            who.append(speaker)
    turns = ''.join(
        f'<div class="turn {"right" if who.index(speaker) else ""}">{picture(speaker + "-talk", "face")}'
        f'<div class="bubble">{jp(line)}<small>{esc(meaning)}</small></div></div>'
        for speaker, line, meaning, _ in bab.dialog['baris'])
    checks = ''.join(f'<li><span>{rich(statement)}</span><em>Benar</em><em>Salah</em></li>'
                     for statement, *_ in bab.dialog['tanya'])
    keys.append(('Percakapan', [('Benar' if ok else 'Salah') + (f'. {rich(why)}' if why else '')
                                for _, ok, why in bab.dialog['tanya']]))
    texts = []
    for number, text in enumerate(bab.teks, 1):
        asks = ''.join(f'<li>{rich(ask)}<span class="line"></span></li>' for ask, _ in text.tanya)
        keys.append((f'Bacaan {number}', [rich(answer) for _, answer in text.tanya]))
        note = f'<p class="note">{rich(text.catatan)}</p>' if text.catatan else ''
        texts.append(f'<section class="text"><p class="ctx"><b>Bacaan {number}.</b> {rich(text.konteks)}</p>'
                     f'<div class="cols">{realia(text)}<div><ol>{asks}</ol>{note}</div></div></section>')
    keys.append(('Giliranmu, contoh', [jp(bab.giliran[1]) + f'<small>{esc(bab.giliran[2])}</small>']))
    questions, key_rows = question_block(bab, keys)
    key = ''.join(f'<div class="kb"><h4>{esc(title)}</h4><ol>{"".join(f"<li>{a}</li>" for a in answers)}</ol></div>'
                  for title, answers in keys)
    explain = ''
    for number, letter, q in key_rows:
        script = ''
        if q['audio']:
            script = '<div class="script">' + ''.join(
                f'<p><i>{esc(NAMES.get(speaker, "アナウンス"))}</i> <span class="jp" lang="ja">{esc(line)}</span></p>'
                for speaker, line in q['audio']) + '</div>'
        explain += f'<li><b>{number}. {letter}</b><span>{rich(q["why"]["id"])}{script}</span></li>'
    shape = ''.join(f'<div><b>{name}</b><small>{what}</small></div>' for name, what in SHAPE)
    can = ''.join(f'<li>{esc(goal)}</li>' for goal in bab.bisa)
    with open(os.path.join(ROOT, 'src', 'styles', 'tokens.css'), encoding='utf-8') as f:
        tokens = f.read()
    with open(os.path.join(HERE, 'buku.css'), encoding='utf-8') as f:
        css = f.read()
    return f'''<!doctype html><html lang="id" data-theme="light"><head><meta charset="utf-8"><title>Buku JFT {bab.nomor}: {esc(bab.judul)}</title>
<style>{_font(600)}{_font(700)}{_font(800)}{tokens}{css}</style></head><body data-tahap="{(bab.nomor - 1) % 9}">
<div class="page first">
  <div class="cover"><div class="ctext"><div class="series">Buku JFT-Basic</div><div class="num">Bab {bab.nomor}</div><h1>{esc(bab.judul)}</h1><p>{esc(bab.tema)}</p></div>{picture(bab.kucing + "-wave", "ccat")}</div>
  <div class="two"><section class="panel goal"><h2>Habis bab ini kamu bisa</h2><ul>{goals}</ul></section>
  <section class="panel"><h2>Ulang dulu di atum</h2><ul class="paws">{paws}</ul></section></div>
  <section class="panel planbox"><div class="planhead"><h2>Dibagi 5 hari</h2><p>Sekitar 15 menit sehari. Centang kalau sudah.</p></div><ul class="plan">{steps}</ul></section>
  <section class="panel"><div class="planhead"><h2>Bentuk tesnya</h2><p>Sekitar 50 soal, 60 menit, dikerjakan di komputer.</p></div><div class="shape">{shape}</div></section>
  <section class="panel hear"><div><h2>Dengarkan juga</h2><p>Pindai kodenya untuk mendengar semua kata, percakapan, dan soal mendengar di bab ini.</p></div>{listen(bab, '', '')}</section>
</div>
<div class="page">{days[0]}{days[1]}</div>
<div class="page">{days[2]}{days[3]}</div>
<div class="page"><h2 class="big"><span class="daytag">Hari 5</span>Ungkapan siap pakai</h2><div class="phrases">{phrases}</div>
  <h2 class="big">Percakapan: {esc(bab.dialog["judul"])}</h2><p class="ctx">{rich(bab.dialog["konteks"])}</p><div class="dialog">{turns}</div>
  <div class="check"><b>Benar atau salah?</b><ol>{checks}</ol></div></div>
<div class="page"><h2 class="big">Baca papan dan pesan</h2>{"".join(texts)}
  <section class="turnme"><h3>Giliranmu menulis</h3><p>{rich(bab.giliran[0])}</p><div class="rules"></div></section></div>
<div class="page half"><div><h2 class="big">Latihan gaya JFT</h2><p class="ctx">12 soal, 3 per bagian. Seperti di tesnya, soal ini tanpa furigana. Coba selesai dalam 15 menit.</p></div>{questions}</div>
<div class="page last"><h2 class="big">Kunci dan pembahasan</h2><div class="keys">{key}</div><h3 class="kh">Latihan gaya JFT</h3><ul class="explain">{explain}</ul>
  <div class="end"><div><h4>Aku sudah bisa</h4><ul class="can">{can}</ul></div>{picture(bab.kucing + "-cheer", "ecat")}</div>
  <p class="foot">Soal di buku ini dibuat atum, bukan soal resmi JFT-Basic.</p></div>
</body></html>'''


def manifest(bab):
    """Isi halaman dengar /dengar/jft-NN."""
    return {
        'id': bab.id,
        'number': bab.nomor,
        'title': jft.dua(bab.judul, bab.judul_en),
        'groups': [{'title': day.judul,
                    'words': [{'jp': plain(w.word), 'kana': w.kana, 'id': w.id, 'en': w.en,
                               'example': {'jp': plain(w.contoh), 'kana': kana(w.contoh), 'id': w.contoh_id,
                                           'en': w.contoh_en}} for w in day.kata]} for day in bab.hari],
        'phrases': [{'jp': plain(u.jp), 'kana': kana(u.jp), 'id': u.id, 'en': u.en} for u in bab.ungkapan],
        'dialog': {'title': bab.dialog['judul'],
                   'lines': [{'who': who, 'jp': plain(line), 'kana': kana(line), 'id': id_, 'en': en}
                             for who, line, id_, en in bab.dialog['baris']]},
        'listening': [{'number': number, 'ask': q['ask']['id'],
                       'lines': [{'who': who, 'kana': line} for who, line in q['audio']]}
                      for number, q in enumerate(bab.soal, 1) if q['audio']],
    }
