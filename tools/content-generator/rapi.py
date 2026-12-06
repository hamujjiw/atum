"""G46 (Pedoman): soal pilih kalimat rapi dan konsisten. Cermin scripts/check-g46.mjs untuk generator, supaya
pengecoh yang membuat soal timpang tidak dipilih sejak awal."""
import re

RATIO = 1.5
MAX_CHOICE = 60

# Catatan register di akhir, misalnya "Siapa orangnya? (sopan)", boleh menyusul tanda akhir.
LATIN_END = re.compile(r'[.?!]["”)]?(?: \([^()]+\))?$')
SPACING = re.compile(r'\s{2}|\s[.,?!;:]|^\s|\s$')
CAPITAL = re.compile(r'^["“(]?[A-ZÀ-Ý0-9]')
PREDICATE = re.compile(r'(です|ます|ました|ません|でした|ましょう|ください|でしょう)[かよね]?[。？！]?$')


def letters(text):
    return len(re.sub(r'\s+', '', text))


# Kalimat bentuk biasa (くつをぬがない, ううん、こない): berpartikel atau berkoma dan berakhir predikat.
PLAIN = re.compile(r'(る|う|く|ぐ|す|つ|ぬ|ぶ|む|た|だ|い|よう|ろう|こう|そう|ごう|ぼう|もう|とう|おう|ろ|れ|え|け|せ|て|め|べ|げ)[かよね]?[。？！]?$')
PARTICLE = re.compile(r'[をにへでがはもと、]')


def is_sentence(jp):
    return bool(PREDICATE.search(jp)) or bool(PARTICLE.search(jp) and PLAIN.search(jp))


def tidy(text):
    """Kalimat terjemahan: huruf kapital di awal, tanda akhir, spasi bersih, paling banyak MAX_CHOICE huruf."""
    return (bool(CAPITAL.match(text)) and bool(LATIN_END.search(text)) and not SPACING.search(text)
            and letters(text) <= MAX_CHOICE)


def is_sentence_meaning(meaning):
    return all(CAPITAL.match(meaning.get(lang, '')) and LATIN_END.search(meaning.get(lang, ''))
               for lang in ('id', 'en'))


def unbalanced(sizes, answer, dialog):
    """Dialog: terpanjang paling banyak RATIO kali terpendek. Satu kalimat: jawaban tidak menonjol karena panjangnya."""
    if dialog:
        return max(sizes) > RATIO * min(sizes)
    others = [s for i, s in enumerate(sizes) if i != answer]
    return sizes[answer] > RATIO * max(others) or RATIO * sizes[answer] < min(others)


def meanings_ok(choices, answer=0, dialog=False):
    """choices: daftar pilihan, tiap pilihan daftar arti {'id', 'en'} per kalimat."""
    if len({len(choice) for choice in choices}) > 1:
        return False
    for lang in ('id', 'en'):
        texts = [[meaning.get(lang, '') for meaning in choice] for choice in choices]
        if any(not text for choice in texts for text in choice):
            return True  # Paw 1 dan 2: arti dibuat dari pola saat aplikasi berjalan.
        if any(' / ' in text or not tidy(text) for choice in texts for text in choice):
            return False
        if unbalanced([letters(' '.join(choice)) for choice in texts], answer, dialog):
            return False
    return True


def form_of(jp):
    """Bentuk pilihan Jepang: kalimat sopan, kalimat biasa, atau kata. Semua pilihan satu soal sebentuk."""
    return 'sopan' if PREDICATE.search(jp) else 'biasa' if is_sentence(jp) else 'kata'


def jp_ok(choices, answer=0):
    """Pilihan kalimat Jepang (L04): sebentuk, tanpa spasi, jawaban tidak menonjol karena panjangnya."""
    if len({form_of(c) for c in choices}) > 1:
        return False
    if any(re.search(r'\s', c) for c in choices):
        return False
    return not unbalanced([letters(c) for c in choices], answer, False)


def exercise_ok(exercise):
    """Soal hasil generator yang lolos G46 butir 1 sampai 5."""
    kind = exercise.get('kind')
    answer = exercise.get('answer', 0)
    if kind in ('read', 'listen'):
        if any(re.search(r'\s', line.get('jp', '')) for line in exercise.get('lines', [])):
            return False
        return meanings_ok([[line.get('meaning') or {} for line in choice] for choice in exercise['choices']],
                           answer,
                           len(exercise.get('lines', [])) > 1 and exercise.get('focus') != 'first')
    first = (exercise.get('choices') or [None])[0]
    if kind == 'drill' and exercise.get('type') in ('L02', 'L03') and isinstance(first, dict):
        if not is_sentence_meaning(exercise['choices'][answer]):
            return True
        return meanings_ok([[c] for c in exercise['choices']], answer)
    if kind == 'drill' and exercise.get('type') in ('L02', 'L04') and isinstance(first, str):
        # Soal kata (しょうちしました di antara kata benda) bukan soal kalimat.
        if not (is_sentence_meaning(exercise.get('meaning') or {}) or 'trains' in exercise
                or 'choiceTrains' in exercise):
            return True
        return jp_ok(exercise['choices'], answer)
    return True
