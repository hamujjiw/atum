from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-101',
    series='Osaka · Tahap 3 · Kota kuliner',
    goals=[
        'mengungkapkan perasaan atau keinginan yang sangat kuat memakai 〜くてたまらない',
        'menyimpulkan sebab yang masuk akal dengan 〜わけだ',
        'mengenal kosakata perasaan dan suasana pasar Kuromon serta jalan pertokoan',
        'membaca dan menulis 5 kanji N3: 注 古 図 週 紙',
    ],
    warmup=[
        fill('たこやきは食べれば食べるほどおいしいです', 'ほど', lead='Lengkapi:', hint='makin ... makin'),
        fill('今年の夏は去年ほど暑くないです', '暑くないです', lead='Lengkapi:', hint='tidak panas'),
        fill('日本語は勉強すれば勉強するほど楽しいです', '楽しいです', lead='Lengkapi:', hint='seru'),
    ],
    vocab=[
        ('Perasaan yang meluap', ['tabetakute', 'nemukute', 'aitakute', 'ureshikute', 'samukute', 'shokuyoku', 'chuumon', 'kaikei']),
        ('Belanja di Kuromon dan shoutengai', ['shoutengai', 'nebiki', 'urikire', 'ninki', 'kuromon', 'kakaku', 'yosan', 'shuunyuu']),
    ],
    trace=['ninki', 'nebiki'],
    spell=['urikire', 'kuromon'],
    patterns=[
        Pattern(
            'te-tamaranai',
            'Aくて／V(たい)くてたまらない: sangat ... sampai tak tertahan',
            'A(くて) / V(たくて) + たまりません',
            examples=['たこやきが食べたくてたまりません'],
            body='Gunakan *〜てたまりません* saat perasaan fisik atau batin (lapar, mengantuk, kangen, ingin makan) terasa begitu kuat sampai tak tertahankan. Kata sifat *い* dan bentuk *たい* berubah menjadi *くて* di depan *たまりません*.',
            tips=[
                'Pola ini dipakai untuk perasaan spontan pembicara sendiri, bukan untuk memerintah atau memuji benda secara dingin seperti ✗{この本は安くてたまらない}.',
            ],
            exercise=[
                fill('たこやきが食べたくてたまりません', 'たまりません', hint='tak tertahankan / banget'),
                order('たこやきが食べたくてたまりません', ['たこやきが', '食べたくて', 'たまりません']),
                write('Tulis: "Saya kangen banget sama keluarga."', 'かぞくに会いたくてたまりません'),
            ],
        ),
        Pattern(
            'wake-da',
            '〜わけだ: pantas saja / makanya',
            'bentuk biasa (なA + な) + わけです',
            examples=['今日はねびきだから、安いわけです'],
            body='Pakai *〜わけです* ketika kamu baru menyadari alasan di balik suatu fakta sehingga kesimpulannya terasa masuk akal ("oh, pantas saja murah!"). Sering berpasangan dengan *だから* di klausa sebab.',
            tips=[
                'Kata sifat な tetap memakai な sebelum わけです, sedangkan kata sifat い dan kata kerja langsung menempel (seperti 安いわけです atau 売り切れになるわけです).',
            ],
            exercise=[
                fill('今日はねびきだから、安いわけです', 'わけです', hint='makanya / pantas saja'),
                order('今日はねびきだから、安いわけです', ['今日は', 'ねびきだから、', '安い', 'わけです']),
                write('Tulis: "Karena populer, makanya pagi-pagi sudah habis."', '人気だから、朝に売り切れになるわけです'),
            ],
        ),
    ],
    kanji_words={
        '注': [('注意する', 'ちゅういする', 'menegur, memperingatkan')],
        '古': [('古い', 'ふるい', 'lama')],
        '図': [('地図', 'ちず', 'peta')],
        '週': [('今週', 'こんしゅう', 'minggu ini')],
        '紙': [('紙', 'かみ', 'kertas')],
    },
    dialog={
        'title': 'Berburu takoyaki diskon',
        'intro': 'Rina dan Kenji berjalan-jalan di jalan pertokoan dekat Pasar Kuromon sambil membahas rencana makan dan belajar.',
        'lines': [
            ('Rina', 'たこやきが食べたくてたまりません'),
            ('Kenji', '今日はねびきだから、安いわけです'),
            ('Rina', '今年の夏は去年ほど暑くないです'),
            ('Kenji', '日本語は勉強すれば勉強するほど楽しいです'),
        ],
        'questions': [
            ask('Apa yang sangat ingin dimakan Rina?', 'Takoyaki (たこやき).'),
            ask('Kenapa harga di toko itu murah menurut Kenji?', 'Karena hari ini ada potongan harga (ねびき).'),
        ],
    },
    culture=[
        (
            'Pasar Kuromon, dapurnya warga Osaka',
            'くろもんいちば (Pasar Kuromon) di pusat Osaka sudah ada sejak zaman Edo. Lorong beratap sepanjang ratusan meter ini penuh kios makanan laut segar, buah, dan jajanan siap santap.',
        ),
        (
            'Potongan harga sore hari di しょうてんがい',
            'Di しょうてんがい (jalan pertokoan beratap) dan supermarket Jepang, stiker ねびき (diskon) sering ditempel menjelang malam untuk makanan siap saji, jadi antrean pembeli biasanya langsung ramai.',
        ),
    ],
    final=[
        read('たこやきが食べたくてたまりません'),
        read('今日はねびきだから、安いわけです'),
        write('Tulis: "Saya kangen banget sama keluarga."', 'かぞくに会いたくてたまりません'),
        kanji_write(('ちゅういする', '注意する'), ('ふるい', '古い'), ('ちず', '地図'), ('こんしゅう', '今週'), ('かみ', '紙')),
    ],
    can=[
        'mengungkapkan perasaan yang sangat kuat dengan 〜くてたまりません',
        'menyimpulkan sebab yang logis dengan 〜わけです',
        'membaca dan menulis kanji 注 古 図 週 紙',
    ],
)
