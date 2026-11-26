"""Generator Ujian Kelulusan Kota 4 Kobe (`ujian-kobe`, 24 soal komprehensif).

Mengikuti spesifikasi Bagian 5 `docs/Pemetaan_Kobe_N4_atum.md` dan skema `ExamContent` / `Question`
di `src/domain/content.ts` (selaras dengan `tools/content-generator/n4/ticket_kobe.py`):
- 24 soal tanpa bantuan (`bare: True` pada seluruh soal; 0 romaji, 0 petunjuk pola, 0 label JLPT/N5/N4/N3/CEFR).
- Tema naratif: "Hari Kelulusan Warga Kobe — Siap Melangkah ke Tingkat Menengah".
- Distribusi seimbang 8 Bagian x 3 soal = 24 soal, mencakup seluruh 8 Can-do Kobe (`K1`–`K8`) masing-masing minimal 3 soal.
- Minimal 65% soal situasi/balasan/bacaan kontekstual (18/24 = 75% kontekstual: 14 soal `L04` situasi/balasan/membaca papan & surat + 4 soal ketik `L07` tanpa bantuan + 3 soal isian `L09` + 3 soal baca kanji `L04 reading`).
- 100% autentik Kota 4 Kobe (Pelabuhan Kobe, Gunung Rokko, kawasan Kitano, Chinatown Nankinmachi, apartemen & aturan sampah warga, klinik Kobe, balai warga, dapur bersama, dan perpisahan hangat menuju kota berikutnya).
"""
from n4.kobe_common import text

EXAM_ID = 'ujian-kobe'
EXAM_PASS_SCORE = 0.85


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


def build_ujian_kobe():
    """Bangun dokumen Ujian Kelulusan Kota 4 Kobe (`ujian-kobe`, 24 soal tanpa bantuan)."""
    questions = [
        # === Bagian 1: Apartemen & Aturan Warga (Soal 1-3 · Can-do K1) ===
        _choice_situation(
            'uk-01',
            '1. Apartemen & Aturan Warga',
            ['K1'],
            'Pilih kalimat yang pas',
            'Kamu bercerita kepada teman bahwa kamu sendiri yang memutuskan pindah tinggal di apartemen dekat Pelabuhan Kobe:',
            [
                '神戸港の近くのアパートに住むことにしました。',
                '神戸港の近くのアパートに住むことになっていました。',
                '神戸港の近くのアパートに住んだばかりです。',
            ],
            '神戸港の近くのアパートに住むことにしました。',
            ['pattern:koto-ni-suru', 'kanji:住', 'kanji:部', 'kanji:屋', 'vocab:koubekou'],
        ),
        _choice_situation(
            'uk-02',
            '1. Apartemen & Aturan Warga',
            ['K1'],
            'Pahami papan aturan warga',
            'Di tempat pembuangan sampah apartemen Kobe terpasang pengumuman: 「燃えるごみは朝八時までに出すことになっています。ルールを守ってください。」 Apa isi aturan tersebut?',
            [
                'Sampah yang bisa dibakar ditetapkan harus dikeluarkan sebelum jam 8 pagi.',
                'Sampah plastik baru boleh dibuang setelah jam 8 malam.',
                'Warga tidak perlu memilah sampah di pagi hari.',
            ],
            'Sampah yang bisa dibakar ditetapkan harus dikeluarkan sebelum jam 8 pagi.',
            ['pattern:koto-ni-natteiru', 'kanji:捨', 'kanji:守', 'vocab:moerugomi'],
            prompt_jp='燃えるごみは朝八時までに出すことになっています。ルールを守ってください。',
        ),
        _choice_situation(
            'uk-03',
            '1. Apartemen & Aturan Warga',
            ['K1'],
            'Pilih kalimat yang pas',
            'Kamu menjelaskan kebiasaan baik yang selalu kamu usahakan sendiri agar tidak mengganggu tetangga di malam hari:',
            [
                '夜は静かにするようにしています。',
                '夜は静かにさせられました。',
                '夜は静かにするはずがありません。',
            ],
            '夜は静かにするようにしています。',
            ['pattern:you-ni-shiteiru', 'kanji:家', 'kanji:守', 'vocab:kinjo'],
        ),

        # === Bagian 2: Tetangga & Paket Pos (Soal 4-6 · Can-do K2) ===
        _choice_situation(
            'uk-04',
            '2. Tetangga & Paket Pos',
            ['K2'],
            'Pilih kalimat yang pas',
            'Kamu akan pergi keluar sebentar dan berharap tetangga sebelah mau menitipkan atau menerima paketmu bila kurir datang:',
            [
                '留守のあいだ、荷物をあずかってほしいんですが。',
                '留守のあいだ、荷物をあずかりっぱなしです。',
                '留守のあいだ、荷物をあずかろうとしません。',
            ],
            '留守のあいだ、荷物をあずかってほしいんですが。',
            ['pattern:te-hoshii', 'kanji:荷', 'kanji:隣', 'vocab:rusu'],
        ),
        _fill_blank(
            'uk-05',
            '2. Tetangga & Paket Pos',
            ['K2'],
            'Berdasarkan jadwal pengiriman di slip pos, seharusnya paket itu pasti tiba hari ini.',
            '予定どおりなら、今日荷物が届く',
            'です。',
            ['はず', 'わけ', 'まま'],
            'はず',
            ['pattern:hazu-da', 'kanji:荷', 'kanji:遅', 'vocab:haitatsu'],
        ),
        _choice_situation(
            'uk-06',
            '2. Tetangga & Paket Pos',
            ['K2'],
            'Pilih jawaban yang pas',
            'Temanmu mengira kamu lupa membalas pesan paket dari tetangga. Kamu meluruskan salah paham itu ("bukan berarti saya lupa, hanya alamat kamarnya keliru"):',
            [
                '忘れたわけではありません。部屋番号を間違えたんです。',
                '忘れたはずがありませんから、荷物を捨てました。',
                '忘れるたびに、返事を書かされました。',
            ],
            '忘れたわけではありません。部屋番号を間違えたんです。',
            ['pattern:wake-da', 'kanji:違', 'kanji:伝', 'vocab:henji'],
            prompt_jp='あれ、お隣さんへの返事を忘れたの？',
        ),

        # === Bagian 3: Rumah & Klinik Kobe (Soal 7-9 · Can-do K3) ===
        _choice_situation(
            'uk-07',
            '3. Rumah & Klinik Kobe',
            ['K3'],
            'Pilih kalimat yang pas',
            'Kamu mengajak teman segera memakan sup selagi masih hangat sebelum mendingin:',
            [
                'スープが冷めないうちに、早く食べましょう。',
                'スープが冷めたまま、毎日食べさせられました。',
                'スープが冷めるたびに、窓を開けっぱなしにします。',
            ],
            'スープが冷めないうちに、早く食べましょう。',
            ['pattern:uchi-ni', 'kanji:冷', 'kanji:温', 'vocab:suupu'],
        ),
        _choice_situation(
            'uk-08',
            '3. Rumah & Klinik Kobe',
            ['K3'],
            'Pilih kalimat yang pas',
            'Di klinik Kobe, dokter menanyakan keluhanmu. Kamu menjelaskan bahwa malam hari kadang-kadang batuk dan sakit kepala muncul, dan pagi ini kamu datang tanpa sarapan:',
            [
                '夜に頭痛が出ることがあります。今朝は朝ご飯を食べずに来ました。',
                '夜に頭痛が出たことがあります。今朝は朝ご飯を食べたばかりです。',
                '夜に頭痛を出すことにしています。今朝は朝ご飯を食べてばかりいます。',
            ],
            '夜に頭痛が出ることがあります。今朝は朝ご飯を食べずに来ました。',
            ['pattern:koto-ga-aru-freq', 'pattern:zuni-naide', 'kanji:医', 'kanji:痛', 'vocab:zutsuu'],
            prompt_jp='今日はどうなさいましたか。',
        ),
        _kanji_reading(
            'uk-09',
            '3. Rumah & Klinik Kobe',
            ['K3'],
            'menyalakan / mematikan (lampu atau AC) — pilih bacaan yang benar untuk kata berikut',
            '消す',
            ['けす', 'ひえる', 'さめる'],
            'けす',
            ['pattern:ppanashi', 'kanji:消', 'kanji:寝', 'vocab:kesu-v'],
        ),

        # === Bagian 4: Gunung Rokko & Badai (Soal 10-12 · Can-do K4) ===
        _fill_blank(
            'uk-10',
            '4. Gunung Rokko & Badai',
            ['K4'],
            'Semakin tinggi mendaki Gunung Rokko, pemandangan Pelabuhan Kobe semakin indah.',
            '六甲山は上へ登れば',
            '、神戸港の景色がきれいに見えます。',
            ['登るほど', '登るたびに', '登るまま'],
            '登るほど',
            ['pattern:ba-hodo', 'kanji:登', 'kanji:港', 'kanji:景'],
        ),
        _choice_situation(
            'uk-11',
            '4. Gunung Rokko & Badai',
            ['K4'],
            'Pilih kalimat yang pas',
            'Saat berjalan turun dari Gunung Rokko, hujan yang tadinya turun deras akhirnya mulai reda dan langit perlahan menjadi terang:',
            [
                '急に降り出した雨が止んで、だんだん明るくなってきました。',
                '急に降り出した雨を止めて、だんだん暗くさせられました。',
                '急に降り出した雨が止むはずがなく、すぐ寝てばかりいます。',
            ],
            '急に降り出した雨が止んで、だんだん明るくなってきました。',
            ['pattern:v-dasu', 'pattern:te-kuru-iku', 'kanji:止', 'kanji:変', 'kanji:続'],
        ),
        _kanji_reading(
            'uk-12',
            '4. Gunung Rokko & Badai',
            ['K4'],
            'pemandangan (di puncak Gunung Rokko)',
            '景色',
            ['けしき', 'みなと', 'あらし'],
            'けしき',
            ['pattern:hodo-kurai', 'kanji:景', 'kanji:色', 'vocab:minato'],
        ),

        # === Bagian 5: Balai Warga & Kereta (Soal 13-15 · Can-do K5) ===
        _choice_situation(
            'uk-13',
            '5. Balai Warga & Kereta',
            ['K5'],
            'Pahami pesan papan edaran warga',
            'Kamu membaca selebaran balai warga Kobe: 「市役所の案内によると、今度の日曜日に港の公園で防災の説明会があるそうです。」 Informasi mana yang tepat?',
            [
                'Menurut panduan balai kota, Minggu ini katanya ada sesi penjelasan siaga bencana di taman pelabuhan.',
                'Acara penjelasan siaga bencana dibatalkan karena kecelakaan kereta.',
                'Warga dilarang berkumpul di taman pelabuhan pada hari Minggu.',
            ],
            'Menurut panduan balai kota, Minggu ini katanya ada sesi penjelasan siaga bencana di taman pelabuhan.',
            ['pattern:ni-yoruto', 'kanji:案', 'kanji:内', 'kanji:説', 'kanji:明'],
            prompt_jp='市役所の案内によると、今度の日曜日に港の公園で防災の説明会があるそうです。',
        ),
        _choice_situation(
            'uk-14',
            '5. Balai Warga & Kereta',
            ['K5'],
            'Pilih kalimat yang pas',
            'Kamu terlambat ke rapat warga karena kecelakaan lalu lintas, tetapi berkat bantuan tetangga yang mengantarmu naik sepeda, kamu nyaris saja ketinggalan kereta:',
            [
                '事故のせいで遅れましたが、お隣さんのおかげで間に合いました。もう少しで乗り遅れるところでした。',
                '事故のおかげで遅れましたが、お隣さんのせいで間に合いました。ちょうど乗り遅れたばかりです。',
                '事故のついでに遅れましたが、お隣さんのかわりに自転車を売りました。',
            ],
            '事故のせいで遅れましたが、お隣さんのおかげで間に合いました。もう少しで乗り遅れるところでした。',
            ['pattern:okage-de', 'pattern:sei-de', 'pattern:tokoro-datta', 'kanji:事', 'kanji:故', 'kanji:合'],
        ),
        _type_unaided(
            'uk-15',
            '5. Balai Warga & Kereta',
            ['K5'],
            'Ucapkan terima kasih kepada tetangga karena berkat bantuannya kamu bisa sampai tepat waktu: "Berkat bantuan Anda, saya sempat tepat waktu."',
            [
                'おかげでまにあいました',
                'おかげで間に合いました',
                'おせわのおかげでまにあいました',
                'あなたのおかげでまにあいました',
                'おかげさまでまにあいました',
                'おかげさまで間に合いました',
            ],
            ['pattern:okage-de', 'kanji:合'],
            context='Di depan pintu stasiun setelah dibantu tetangga Kobe',
        ),

        # === Bagian 6: Siaga & Kerja Bakti (Soal 16-18 · Can-do K6) ===
        _choice_situation(
            'uk-16',
            '6. Siaga & Kerja Bakti',
            ['K6'],
            'Pilih kalimat yang pas',
            'Saat latihan siaga bencana di sekolah Kobe, instruktur menjelaskan prosedur aman jika terjadi gempa bumi:',
            [
                '地震の場合は、エレベーターを使うべきではありません。安全な場所へ逃げてください。',
                '地震のついでに、エレベーターを使うことにしています。危険な場所へ遊んでください。',
                '地震のたびに、エレベーターを動かさせられました。',
            ],
            '地震の場合は、エレベーターを使うべきではありません。安全な場所へ逃げてください。',
            ['pattern:baai-wa', 'pattern:beki-da', 'kanji:全', 'kanji:危', 'kanji:険', 'kanji:逃'],
        ),
        _choice_situation(
            'uk-17',
            '6. Siaga & Kerja Bakti',
            ['K6'],
            'Pilih kalimat yang pas',
            'Pada Minggu pagi, tepat saat kamu baru hendak keluar rumah untuk jalan-jalan, kamu malah terpaksa disuruh ikut mencabut rumput kerja bakti:',
            [
                '家を出かけようとしたとき、草取りをさせられました。',
                '家を出かけたばかりに、草取りをさせました。',
                '家を出かけるはずなのに、草取りをすることにしました。',
            ],
            '家を出かけようとしたとき、草取りをさせられました。',
            ['pattern:you-to-suru', 'pattern:shieki-ukemi', 'kanji:忙', 'kanji:仕', 'kanji:業', 'vocab:kusatori'],
        ),
        _type_unaided(
            'uk-18',
            '6. Siaga & Kerja Bakti',
            ['K6'],
            'Ceritakan kepada teman bahwa kamu terpaksa menunggu lama saat berbaris di taman: "Saya terpaksa disuruh menunggu lama."',
            [
                'ながくまたされました',
                '長く待たされました',
                'またされました',
                '待たされました',
            ],
            ['pattern:shieki-ukemi', 'vocab:matasaremashita'],
            context='Mengobrol dengan Miko seusai kerja bakti Minggu pagi',
        ),

        # === Bagian 7: Kafe Nankinmachi & Kitano (Soal 19-21 · Can-do K7) ===
        _choice_situation(
            'uk-19',
            '7. Kafe Nankinmachi & Kitano',
            ['K7'],
            'Pilih balasan santai yang pas',
            'Kamu mengobrol santai dengan teman di kafe dekat Chinatown. Kamu ingin memastikan ulang jam janjian besok dan bilang bahwa kamu akan beli roti duluan:',
            [
                'あしたの約束、何時だっけ？パン屋でパンを買っとくね。',
                'あしたの約束、何時ばかりですか？パン屋でパンを買わされました。',
                'あしたの約束、何時べきですか？パン屋でパンを買うはずがありません。',
            ],
            'あしたの約束、何時だっけ？パン屋でパンを買っとくね。',
            ['pattern:tte-kke', 'pattern:kogo-shukuyaku', 'kanji:写', 'kanji:真', 'kanji:有', 'vocab:yakusoku', 'vocab:panya'],
            prompt_jp='あした、中華街でぶたまん食べようよ。',
        ),
        _choice_situation(
            'uk-20',
            '7. Kafe Nankinmachi & Kitano',
            ['K7'],
            'Pilih kalimat yang pas',
            'Saat berjalan-jalan di kawasan Kitano, kamu memuji cuaca khas musim semi dan menceritakan bahwa adik perempuanmu terlihat ingin makan puding khas Kobe:',
            [
                '今日は春らしい天気ですね。妹は神戸のプリンを食べたがっています。',
                '今日は春っぽい天気ですね。妹は神戸のプリンを食べたいです。',
                '今日は春のかわりに天気ですね。妹は神戸のプリンを食べさせました。',
            ],
            '今日は春らしい天気ですね。妹は神戸のプリンを食べたがっています。',
            ['pattern:mitaina-rashii-khas', 'pattern:garu-tagaru', 'kanji:春', 'kanji:服', 'kanji:妹', 'vocab:purin'],
        ),
        _kanji_reading(
            'uk-21',
            '7. Kafe Nankinmachi & Kitano',
            ['K7'],
            'makanan gaya Barat (kuliner populer dekat Pelabuhan Kobe)',
            '洋食',
            ['ようしょく', 'ようふく', 'しょくひん'],
            'ようしょく',
            ['pattern:toka-nanka', 'kanji:洋', 'kanji:服', 'vocab:youshoku'],
        ),

        # === Bagian 8: Dapur & Perpisahan (Soal 22-24 · Can-do K8) ===
        _fill_blank(
            'uk-22',
            '8. Dapur & Perpisahan',
            ['K8'],
            'Sekalian pergi belanja ke supermarket, tolong belikan kecap asin untuk masakan nabe.',
            'スーパーへ買い物に行く',
            '、しょうゆを買ってきてくれる？',
            ['ついでに', 'かわりに', 'たびに'],
            'ついでに',
            ['pattern:tsuide-ni', 'kanji:野', 'kanji:菜', 'kanji:切', 'vocab:shouyu'],
        ),
        _type_unaided(
            'uk-23',
            '8. Dapur & Perpisahan',
            ['K8'],
            'Di pesta perpisahan Kobe, ungkapkan penyesalan hangatmu: "Seharusnya dulu saya datang ke Kobe lebih awal."',
            [
                'もっとはやくこうべへくればよかったです',
                'もっと早く神戸へ来ればよかったです',
                'もっとはやくこうべにくればよかったです',
                'もっと早く神戸に来ればよかったです',
            ],
            ['pattern:ba-yokatta', 'kanji:神', 'kanji:戸', 'vocab:kobe'],
            context='Pesta perpisahan bersama tetangga dan teman-teman Kobe',
        ),
        _type_unaided(
            'uk-24',
            '8. Dapur & Perpisahan',
            ['K8'],
            'Di peron Stasiun Kobe, ucapkan terima kasih dengan bahasa hormat kepada nenek tetangga atas semua kebaikannya selama ini: "Terima kasih banyak atas bantuan Anda selama ini."',
            [
                'ほんとうにおせわになりました',
                '本当にお世話になりました',
                'おせわになりました',
                'お世話になりました',
                'いろいろおせわになりました',
                'いろいろお世話になりました',
            ],
            ['pattern:noni-kontras', 'kanji:世', 'kanji:残', 'kanji:念', 'kanji:迎', 'vocab:osewa'],
            context='Salam perpisahan hormat di peron Stasiun Kobe menuju kota berikutnya',
        ),
    ]

    return {
        'id': EXAM_ID,
        'city': 'kobe',
        'passScore': EXAM_PASS_SCORE,
        'badge': 'tamat-kobe',
        'letter': 'surat-k8',
        'title': text(
            'Ujian Kelulusan Kota 4: Kobe',
            'City 4 Graduation Exam: Kobe',
        ),
        'theme': text(
            'Hari Kelulusan Warga Kobe — Siap Melangkah ke Tingkat Menengah',
            'Kobe Graduation Day — Ready for Intermediate',
        ),
        'questions': questions,
    }


__all__ = ['EXAM_ID', 'EXAM_PASS_SCORE', 'build_ujian_kobe']
