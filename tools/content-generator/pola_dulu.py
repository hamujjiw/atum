"""G7 langkah 2 dan 3: soal tulis pola baru menunggu sampai pola itu dilatih.

Kartu pola saja belum cukup untuk langsung menulis kalimat, jadi sebelum soal tulis (L07) pertama sebuah pola baru harus
ada paling sedikit `PRACTICE` soal lain yang melatih pola itu (baca, dengar, pilih, susun, isian). Langkah ini berjalan
sesudah sesi jadi: ia hanya menata ulang urutan soal di satu sesi, lalu kalau belum cukup menukar soal antarsesi di jari
yang sama. Tidak ada soal, kunci, atau kartu yang berubah. Paw N2 terkunci (169-264) tidak disentuh.
"""
from sessions import (ACTIVE_MAX_PAW, BUILD, FINGERS, MAX_WRITES, PRACTICE, PRODUCTION, _fits_order,
                      _warmup_word_question, exercise_stage, g7_ok, item_ids, player_type, practice_ids, trained)

FIRST_PAW = 1
SWAP_BUDGET = 3000
ORDER_BUDGET = 6000


def is_write(exercise):
    return player_type(exercise) == 'L07'


def understands(exercise):
    """Soal memahami kalimat Jepang: baca, dengar, atau susun arti (ubinnya kata bahasa Indonesia)."""
    return player_type(exercise) in ('L02', 'L03', 'L04') or 'decoys' in exercise


def card_words(cards):
    return {w for card in cards for w in (card['words'] if 'words' in card else
                                          ['kanji:' + card['carrier']] if 'carrier' in card else [])}


def card_patterns(cards):
    return {card['pattern'] for card in cards if 'pattern' in card}


def shortage(order, done, own, written):
    """Jumlah latihan yang masih kurang sebelum soal tulis pertama tiap pola di `own`."""
    done, written, short = dict(done), set(written), 0
    for exercise in order:
        mine = trained(exercise) & own
        if is_write(exercise):
            for pattern in mine - written:
                short += max(0, PRACTICE - done.get(pattern, 0))
            written |= mine
        else:
            for pattern in mine:
                done[pattern] = done.get(pattern, 0) + 1
    return short


def arrange(exercises, cards, done, own, written):
    """Urutan sah yang paling dekat dengan urutan semula dan menaruh latihan pola sebelum soal tulisnya, atau None."""
    intro, has_pattern = card_words(cards), bool(card_patterns(cards))
    easy = any(exercise_stage(e) < 2 for e in exercises)
    budget = [ORDER_BUDGET]

    def search(out, rest, done, written, opened):
        if not rest:
            return out if not cards or g7_ok(cards, out) else None
        budget[0] -= 1
        if budget[0] < 0:
            return None
        waiting = {p for e in rest if is_write(e) for p in trained(e) & own if p not in written
                   and done.get(p, 0) < PRACTICE}
        kinds = {}
        for e in rest:
            kinds[player_type(e)] = kinds.get(player_type(e), 0) + 1
        if 2 * max(kinds.values()) - 1 > len(rest) + (1 if not out else 0):
            return None
        # Pola yang menunggu dilatih dulu: soal memahami (baca, dengar, susun arti), lalu isian dan susun kalimat.
        for e in sorted(rest, key=lambda e: (is_write(e), not trained(e) & waiting, not understands(e))
                        if opened and waiting else (0, 0, 0)):
            if not _fits_order(out, e):
                continue
            if not out and cards and easy and exercise_stage(e) == 2:
                continue
            warm = _warmup_word_question(e, intro)
            if has_pattern and not opened and not warm and player_type(e) in PRODUCTION:
                continue
            mine = trained(e) & own
            if is_write(e):
                if any(done.get(p, 0) < PRACTICE for p in mine - written):
                    continue
                found = search([*out, e], [r for r in rest if r is not e], done, written | mine, opened or not warm)
            else:
                now = {**done, **{p: done.get(p, 0) + 1 for p in mine}} if mine else done
                found = search([*out, e], [r for r in rest if r is not e], now, written, opened or not warm)
            if found:
                return found
        return None

    return search([], list(exercises), done, frozenset(written), not has_pattern)


def session_ok(exercises, cards, index, finger):
    """Aturan isi sesi yang bisa berubah karena pertukaran (scripts/check-paw-sessions.mjs)."""
    kinds = [player_type(e) for e in exercises]
    if finger:
        if kinds.count('L07') > MAX_WRITES:
            return False
        if index > 0 and 3 * sum(k in BUILD for k in kinds) < len(kinds):
            return False
    if kinds.count('L05') > 1:
        return False
    practiced = {w for e in exercises for w in practice_ids(e)}
    return all(w in practiced for card in cards for w in card.get('words', []))


def practise_first(paw):
    """Tata ulang satu Paw. Mengembalikan daftar (langkah, sesi, pola) yang masih kurang latihan."""
    number = int(paw['id'].split('-')[1])
    if not FIRST_PAW <= number <= ACTIVE_MAX_PAW:
        return []
    own = {p for step in paw['steps'] for p in card_patterns(step['cards'])}
    new_words = {w['key'] for w in paw['words']} | {w for step in paw['steps'] for w in card_words(step['cards'])}
    done, written, known, shown, left = {}, set(), set(), set(), []

    def after(exercises):
        for e in exercises:
            mine = trained(e) & own
            if is_write(e):
                written.update(mine)
            else:
                for p in mine:
                    done[p] = done.get(p, 0) + 1

    for step in paw['steps']:
        by_key = {e['key']: e for e in step['exercises']}
        sessions = step.get('sessions')
        if not sessions:
            after(step['exercises'])
            continue
        finger = step['key'] in FINGERS
        lists = [[by_key[k] for k in s['exercises']] for s in sessions]
        cards = [s['cards'] for s in sessions]
        for index in range(len(sessions)):
            known |= card_words(cards[index])
            shown |= card_patterns(cards[index])
            if shortage(lists[index], done, own, written):
                best = arrange(lists[index], cards[index], done, own, written)
                if best:
                    lists[index] = best
                else:
                    swapped = swap(lists, cards, index, finger, done, own, written, known, shown, new_words)
                    if not swapped:
                        left += [(step['key'], index, p) for e in lists[index] if is_write(e)
                                 for p in sorted(trained(e) & own - written) if done.get(p, 0) < PRACTICE]
            after(lists[index])
        for session, exercises in zip(sessions, lists):
            session['exercises'] = [e['key'] for e in exercises]
    return left


def swap(lists, cards, index, finger, done, own, written, known, shown, new_words, depth=2, budget=None):
    """Tukar satu atau dua soal sesi ini dengan soal sesi sesudahnya di jari yang sama supaya soal tulisnya cukup
    latihan. Tukar tulis dengan latihan pola yang sama didahulukan, lalu yang jenisnya sepadan dan sesinya terdekat."""
    budget = budget or [SWAP_BUDGET]
    here = lists[index]
    pending = {p for e in here if is_write(e) for p in trained(e) & own - written}
    options = []
    for later in range(index + 1, len(lists)):
        for i, mine in enumerate(here):
            for j, other in enumerate(lists[later]):
                if item_ids(other) & new_words - known or trained(other) & own - shown:
                    continue
                if set(other.get('choiceTrains') or []) & own - shown:
                    continue
                gain = bool(trained(other) & pending) and not is_write(other)
                out = is_write(mine) and bool(trained(mine) & pending)
                if not gain and not out or is_write(other) and trained(other) & pending:
                    continue
                same = (player_type(mine) in BUILD) == (player_type(other) in BUILD)
                options.append(((not (gain and out), not same, later - index, i, j), later, i, j))
    options.sort(key=lambda o: o[0])
    ready = []
    for _, later, i, j in options:
        a, b = list(here), list(lists[later])
        a[i], b[j] = b[j], a[i]
        if session_ok(a, cards[index], index, finger) and session_ok(b, cards[later], later, finger):
            ready.append((later, a, b))
    for later, a, b in ready:
        budget[0] -= 1
        if budget[0] < 0:
            return False
        first = arrange(a, cards[index], done, own, written)
        # Sesi tujuan cukup sah urutannya di sini; latihan pola di dalamnya diperiksa saat gilirannya.
        second = first and arrange(b, cards[later], {p: PRACTICE for p in own}, own, written)
        if second:
            lists[index], lists[later] = first, second
            return True
    if depth > 1:
        for later, a, b in ready[:40]:
            trial = list(lists)
            trial[index], trial[later] = a, b
            if swap(trial, cards, index, finger, done, own, written, known, shown, new_words, depth - 1, budget):
                # Sesi yang isinya berubah di tukar pertama saja belum tentu sudah ditata ulang.
                second = arrange(trial[later], cards[later], {p: PRACTICE for p in own}, own, written)
                if second:
                    trial[later] = second
                    lists[:] = trial
                    return True
    return False


def practise_all(paws):
    """Tata ulang semua Paw kota; berhenti kalau masih ada pola yang ditulis sebelum cukup dilatih."""
    left = [f"{paw['id']}: {' '.join(map(str, row))}" for paw in paws for row in practise_first(paw)]
    if left:
        raise SystemExit('Pola baru ditulis sebelum cukup dilatih (G7):\n' + '\n'.join(sorted(set(left))))
