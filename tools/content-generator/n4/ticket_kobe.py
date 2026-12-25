"""Generator Tes Tiket Kota 3 Okayama -> Kota 4 Kobe (`tiket-kobe`).

Mengikuti spesifikasi Bagian 2 `docs/arsip/Pemetaan_Okayama_N4_atum.md` dan skema `ExamContent` /
`Question` di `src/domain/content.ts` (selaras dengan `TICKET_PASS = 0.85` dan `ticketId('kobe') = 'tiket-kobe'`
di `src/domain/city.ts`):
- 20 soal tanpa bantuan (`bare: True` pada seluruh soal; 0 romaji, 0 petunjuk pola).
- Tema naratif: "Hari Terakhir di Okayama sebelum Naik Shinkansen ke Kobe".
- Minimal 65% soal situasi/balasan kontekstual (14/20 = 70% soal kontekstual `L04` situasi/balasan +
  4 soal isian/baca kanji `L09`/`L04 reading` + 2 soal ketik `L07` tanpa bantuan).
- Distribusi seimbang di 6 Bagian blueprint (Soal 1-3, 4-6, 7-9, 10-12, 13-15, 16-20) dan
  mencakup seluruh Can-do `O1`–`O6` masing-masing minimal 3 soal.
- 100% autentik Okayama (Stasiun Okayama, Korakuen, Kastel Okayama, Kurashiki, kibidango,
  persik putih, Shinkansen menuju Kobe; 0 referensi Hiroshima/Miyajima).
"""
from n4.common import text

TICKET_ID = 'tiket-kobe'
TICKET_PASS_SCORE = 0.85


def _choice_situation(qid, section, can_do, instruction, prompt_id, choices, answer, items, prompt_jp=None):
    prompt = {'id': prompt_id}
    if prompt_jp:
        prompt['jp'] = prompt_jp
    return {
        'id': qid,
        'type': 'L04',
        'instruction': instruction,
        'prompt': prompt,
        'choices': list(choices),
        'answer': answer,
        'items': list(items),
        'bare': True,
        'contextual': True,
        'section': section,
        'canDo': list(can_do),
    }


def _fill_blank(qid, section, can_do, prompt_id, before, after, choices, answer, items):
    return {
        'id': qid,
        'type': 'L09',
        'prompt': {'id': prompt_id, 'before': before, 'after': after},
        'choices': list(choices),
        'answer': answer,
        'items': list(items),
        'bare': True,
        'contextual': False,
        'section': section,
        'canDo': list(can_do),
    }


def _kanji_reading(qid, section, can_do, meaning_id, jp, choices, answer, items):
    return {
        'id': qid,
        'type': 'L04',
        'reading': True,
        'prompt': {'id': meaning_id, 'jp': jp},
        'choices': list(choices),
        'answer': answer,
        'items': list(items),
        'bare': True,
        'contextual': False,
        'section': section,
        'canDo': list(can_do),
    }


def _type_unaided(qid, section, can_do, prompt_id, accept, items, context=None):
    q = {
        'id': qid,
        'type': 'L07',
        'prompt': {'id': prompt_id},
        'accept': list(accept),
        'items': list(items),
        'bare': True,
        'contextual': True,
        'section': section,
        'canDo': list(can_do),
    }
    if context:
        q['context'] = context
    return q


def build_ticket_kobe():
    """Bangun dokumen Tes Tiket Okayama -> Kobe (`tiket-kobe`, 20 soal tanpa bantuan)."""
    questions = [
        # === Bagian 1: Stasiun & Rencana Jalan (Soal 1-3 · Can-do O1, O6) ===
        _choice_situation(
            'tk-01',
            '1. Stasiun & Rencana Jalan',
            ['O1'],
            'Pilih kalimat yang pas',
            'Kamu keluar dari pintu timur Stasiun Okayama lalu tersesat. Kamu menjelaskan situasimu kepada petugas stasiun:',
            [
                'すみません、道に迷ったんです。',
                'すみません、道を歩きました。',
                'すみません、道が遠すぎます。',
            ],
            'すみません、道に迷ったんです。',
            ['pattern:ndesu', 'kanji:道', 'vocab:mayou-v'],
        ),
        _choice_situation(
            'tk-02',
            '1. Stasiun & Rencana Jalan',
            ['O1', 'O6'],
            'Pilih kalimat yang pas',
            'Kamu ingin pergi ke Taman Korakuen dan membuka pertanyaan dengan halus kepada petugas loket informasi Okayama:',
            [
                '後楽園へ行きたいんですが、バス乗り場はどこですか。',
                '後楽園へ行きましたから、バスに乗ります。',
                '後楽園へ行ったばかりです。',
            ],
            '後楽園へ行きたいんですが、バス乗り場はどこですか。',
            ['pattern:ndesuga', 'kanji:園', 'kanji:乗', 'vocab:korakuen', 'vocab:noriba'],
        ),
        _choice_situation(
            'tk-03',
            '1. Stasiun & Rencana Jalan',
            ['O1', 'O6'],
            'Pilih kalimat yang pas',
            'Di loket Stasiun Okayama, kamu ingin memastikan apakah dengan tiket terusan ini kamu bisa naik bus menuju Korakuen:',
            [
                'このきっぷでバスに乗れますか。',
                'このきっぷでバスに乗らせますか。',
                'このきっぷでバスに乗ったところです。',
            ],
            'このきっぷでバスに乗れますか。',
            ['pattern:kanou', 'kanji:岡', 'kanji:乗', 'vocab:ticket'],
        ),

        # === Bagian 2: Persiapan & Saran Teman (Soal 4-6 · Can-do O1, O2) ===
        _choice_situation(
            'tk-04',
            '2. Persiapan & Saran Teman',
            ['O1', 'O2'],
            'Pilih kalimat yang pas',
            'Malam sebelum berangkat ke Kurashiki, temanmu bertanya soal tiket kereta. Kamu sudah membelinya terlebih dahulu agar besok tidak antre:',
            [
                'もうきっぷを買っておきました。',
                'もうきっぷを買ってしまいました。',
                'もうきっぷを買うところです。',
            ],
            'もうきっぷを買っておきました。',
            ['pattern:te-okimasu', 'kanji:置', 'vocab:ticket'],
        ),
        _choice_situation(
            'tk-05',
            '2. Persiapan & Saran Teman',
            ['O1', 'O2'],
            'Pilih jawaban yang pas',
            'Temanmu merasa tidak enak badan dan sedikit demam menjelang jalan-jalan ke Kurashiki. Kamu memberi saran yang tepat:',
            [
                '薬を飲んで、ゆっくり休んだほうがいいですよ。',
                '薬を飲んだばかりですよ。',
                '薬を飲ませてください。',
            ],
            '薬を飲んで、ゆっくり休んだほうがいいですよ。',
            ['pattern:ta-hou-ga-ii', 'kanji:薬', 'kanji:熱', 'vocab:kusuri'],
            prompt_jp='ちょっと熱があるんです。',
        ),
        _fill_blank(
            'tk-06',
            '2. Persiapan & Saran Teman',
            ['O2', 'O6'],
            'Sore ini mungkin hujan, jadi bawa payung saja (lupa payung bakal repot!).',
            '夕方、雨が降る',
            'から、傘を忘れないでね。',
            ['かもしれません', 'はずです', 'ところです'],
            'かもしれません',
            ['pattern:kamoshiremasen', 'kanji:忘', 'kanji:雨', 'kanji:降', 'vocab:forget-v'],
        ),

        # === Bagian 3: Rute & Usaha (Soal 7-9 · Can-do O2, O6) ===
        _choice_situation(
            'tk-07',
            '3. Rute & Usaha',
            ['O2', 'O6'],
            'Pilih kalimat yang pas',
            'Dari Taman Korakuen kamu ingin menyeberang jembatan ke Kastel Okayama, tetapi bingung jalannya. Kamu bertanya saran rute:',
            [
                '岡山城へはどう行けばいいですか。',
                '岡山城へは行ったことがありますか。',
                '岡山城へは行きすぎました。',
            ],
            '岡山城へはどう行けばいいですか。',
            ['pattern:ba-ii', 'kanji:城', 'kanji:橋', 'kanji:歩', 'vocab:okayamajou'],
        ),
        _choice_situation(
            'tk-08',
            '3. Rute & Usaha',
            ['O2'],
            'Pilih jawaban yang pas',
            'Temanmu bingung memilih oleh-oleh khas Okayama untuk dibawa pulang. Kamu merekomendasikan kibidango:',
            [
                '岡山のおみやげなら、きびだんごがいいですよ。',
                '岡山のおみやげなので、きびだんごを食べられません。',
                '岡山のおみやげを落としましたよ。',
            ],
            '岡山のおみやげなら、きびだんごがいいですよ。',
            ['pattern:nara', 'vocab:okayama', 'vocab:kibidango'],
            prompt_jp='岡山のおみやげ、何がいいかな。',
        ),
        _fill_blank(
            'tk-09',
            '3. Rute & Usaha',
            ['O2', 'O6'],
            'Saya menabung demi perjalanan berikutnya ke Kobe.',
            '次の旅行の',
            '、毎日貯金しています。',
            ['ために', 'のに', 'そうに'],
            'ために',
            ['pattern:tameni-noni', 'kanji:貯', 'kanji:次', 'vocab:chokin'],
        ),

        # === Bagian 4: Belanja Oleh-oleh & Kabar Festival (Soal 10-12 · Can-do O3, O6) ===
        _choice_situation(
            'tk-10',
            '4. Belanja Oleh-oleh & Kabar Festival',
            ['O3', 'O6'],
            'Pilih kalimat yang pas',
            'Di toko buah dekat Stasiun Okayama, kamu melihat buah persik putih yang segar dan berkomentar bahwa buah itu kelihatannya manis:',
            [
                'この白桃、とても甘そうですね。',
                'この白桃、とても甘いそうです。',
                'この白桃、甘すぎたところです。',
            ],
            'この白桃、とても甘そうですね。',
            ['pattern:sou-mitame', 'kanji:甘', 'kanji:桃', 'vocab:momo'],
        ),
        _choice_situation(
            'tk-11',
            '4. Belanja Oleh-oleh & Kabar Festival',
            ['O3', 'O6'],
            'Pilih kalimat yang pas',
            'Koper oleh-olehmu ternyata terlalu berat untuk dibawa naik tangga, jadi kamu memilih kotak kibidango yang mudah dijinjing:',
            [
                'この箱は重すぎますから、持ちやすい方にします。',
                'この箱は重すぎるので、持ちにくい方にします。',
                'この箱は軽すぎますから、重い方にします。',
            ],
            'この箱は重すぎますから、持ちやすい方にします。',
            ['pattern:sugimasu', 'pattern:yasui-nikui', 'kanji:重', 'kanji:軽', 'vocab:mochiyasui'],
        ),
        _choice_situation(
            'tk-12',
            '4. Belanja Oleh-oleh & Kabar Festival',
            ['O3', 'O6'],
            'Pilih kalimat yang pas',
            'Menurut prakiraan cuaca dan kabar warga yang kamu dengar, malam ini ada festival di dekat Kastel Okayama dan sepertinya cuaca akan cerah:',
            [
                '天気予報によると、今夜はお祭りがあって、晴れるそうです。',
                '天気予報によると、今夜はお祭りがあって、雨が降るそうです。',
                '天気予報によると、今夜はお祭りがないそうです。',
            ],
            '天気予報によると、今夜はお祭りがあって、晴れるそうです。',
            ['pattern:sou-denbun', 'kanji:祭', 'kanji:予', 'kanji:報', 'vocab:tenkiyohou', 'vocab:matsuri'],
        ),

        # === Bagian 5: Kerja Paruh Waktu & Kejadian Tak Terduga (Soal 13-15 · Can-do O4) ===
        _choice_situation(
            'tk-13',
            '5. Kerja Paruh Waktu & Kejadian Tak Terduga',
            ['O4'],
            'Pilih kalimat yang pas',
            'Sepulang kerja paruh waktu di kedai Okayama, kamu kehujanan di jalan karena tidak membawa payung. Kamu bercerita kepada temanmu:',
            [
                '帰る途中で雨に降られてしまいました。',
                '帰る途中で雨が降りそうでした。',
                '帰る途中で雨が降ったそうです。',
            ],
            '帰る途中で雨に降られてしまいました。',
            ['pattern:ukemi-meiwaku', 'kanji:帰', 'vocab:furaremashita'],
        ),
        _choice_situation(
            'tk-14',
            '5. Kerja Paruh Waktu & Kejadian Tak Terduga',
            ['O4'],
            'Pilih kalimat yang pas',
            'Kamu sangat senang karena hari ini dipuji oleh manajer toko atas kerja kerasmu melayani tamu:',
            [
                '今日、店長に褒められました。',
                '今日、店長を褒めました。',
                '今日、店長を褒めておきました。',
            ],
            '今日、店長に褒められました。',
            ['pattern:ukemi', 'kanji:褒', 'kanji:働', 'vocab:tenchou', 'vocab:homeraremashita'],
        ),
        _choice_situation(
            'tk-15',
            '5. Kerja Paruh Waktu & Kejadian Tak Terduga',
            ['O4'],
            'Pilih kalimat yang pas',
            'Karena harus berkemas untuk berangkat ke Kobe esok pagi, kamu meminta izin dengan sangat sopan kepada manajer toko untuk pulang lebih awal hari ini:',
            [
                'すみません、今日、早く帰らせていただけませんか。',
                'すみません、今日、早く帰らせました。',
                'すみません、今日、早く帰られました。',
            ],
            'すみません、今日、早く帰らせていただけませんか。',
            ['pattern:sasete-kudasai', 'kanji:早', 'kanji:帰', 'vocab:kaerasete-itadakemasenka'],
        ),

        # === Bagian 6: Di Penginapan & Perpisahan (Soal 16-20 · Can-do O5, O6) ===
        _choice_situation(
            'tk-16',
            '6. Di Penginapan & Perpisahan',
            ['O5', 'O6'],
            'Pilih kalimat yang pas',
            'Di meja resepsionis penginapan Okayama, kamu bertanya secara tidak langsung apakah staf tahu jam berapa Shinkansen berikutnya menuju Kobe berangkat:',
            [
                '次の新幹線が何時に出発するか、知っていますか。',
                '次の新幹線が何時に出発するから、知っていますか。',
                '次の新幹線が何時に出発したばかりですか。',
            ],
            '次の新幹線が何時に出発するか、知っていますか。',
            ['pattern:ka-dou-ka', 'kanji:知', 'kanji:発', 'kanji:次', 'vocab:shuppatsu', 'vocab:shitteimasuka'],
        ),
        _choice_situation(
            'tk-17',
            '6. Di Penginapan & Perpisahan',
            ['O5'],
            'Pilih kalimat yang pas',
            'Saat membantu menyambut tamu di penginapan tradisional Kurashiki, kamu mempersilakan tamu duduk lalu menawarkan teh dengan bahasa hormat:',
            [
                'どうぞお座りください。お茶を召し上がりますか。',
                'どうぞ座ってください。お茶をいただきますか。',
                'どうぞ座りなさい。お茶を参りますか。',
            ],
            'どうぞお座りください。お茶を召し上がりますか。',
            ['pattern:o-kudasai', 'pattern:sonkeigo-tokushu', 'kanji:座', 'kanji:茶', 'kanji:客', 'vocab:osuwarikudasai', 'vocab:meshiagarimasuka'],
        ),
        _type_unaided(
            'tk-18',
            '6. Di Penginapan & Perpisahan',
            ['O5'],
            'Tamu membawa koper besar di lobi penginapan. Tawarkan membawakan barang bawaannya dengan bahasa rendah hati ("Biar saya bawakan barang Anda").',
            [
                'おにもつをおもちします',
                'お荷物をお持ちします',
                'おにもつをお持ちします',
                'お荷物をおもちします',
                'にもつをおもちします',
                '荷物をお持ちします',
            ],
            ['pattern:o-shimasu', 'vocab:omochishimasu', 'vocab:luggage'],
            context='Di lobi penginapan tradisional Okayama',
        ),
        _kanji_reading(
            'tk-19',
            '6. Di Penginapan & Perpisahan',
            ['O5', 'O6'],
            'pergi / datang (rendah hati, bentuk sopan)',
            '参ります',
            ['まいります', 'もうします', 'おります'],
            'まいります',
            ['pattern:kenjougo-tokushu', 'kanji:参', 'vocab:mairimasu'],
        ),
        _type_unaided(
            'tk-20',
            '6. Di Penginapan & Perpisahan',
            ['O6'],
            'Mochi mengantarmu sampai peron Stasiun Okayama dan Shinkansen ke Kobe sudah membuka pintu. Kabari temanmu di Kobe: "Sekarang saya baru akan naik Shinkansen."',
            [
                'いま、しんかんせんにのるところです',
                '今、新幹線に乗るところです',
                'いましんかんせんにのるところです',
                '今新幹線に乗るところです',
            ],
            ['pattern:tokoro', 'kanji:着', 'kanji:発', 'kanji:別', 'vocab:shinkansen', 'vocab:noru-tokoro'],
            context='Di peron Shinkansen Stasiun Okayama menuju Kobe',
        ),
    ]

    return {
        'id': TICKET_ID,
        'fromCity': 'okayama',
        'toCity': 'kobe',
        'passScore': TICKET_PASS_SCORE,
        'title': text(
            'Tes Tiket Okayama → Kobe',
            'Okayama → Kobe Ticket Test',
        ),
        'theme': text(
            'Hari Terakhir di Okayama sebelum Naik Shinkansen ke Kobe',
            'Last Day in Okayama before Taking the Shinkansen to Kobe',
        ),
        'questions': questions,
    }
