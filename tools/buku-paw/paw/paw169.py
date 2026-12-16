from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-169',
    series='Shizuoka · Tahap 1 · Tiba & Fuji',
    goals=[
        'mengungkapkan daya tarik khas yang hanya dimiliki sesuatu memakai Nならでは',
        'menyatakan dugaan sangat kuat ("pasti ...") dengan 〜にそういない',
        'mengenal kosakata awal Shizuoka, Gunung Fuji, puncak, dan pemandangan pagi',
        'membaca dan menulis 5 kanji N2: 士 岳 拝 仰 輝',
    ],
    warmup=[
        fill('貧しいながらも、夫婦は幸せです', 'ながらも', lead='Lengkapi:', hint='meskipun'),
        fill('小さな店ながらも、町を支える店です', 'ながらも', lead='Lengkapi:', hint='meskipun'),
        fill('名古屋のことはわすれまい', 'まい', lead='Lengkapi:', hint='tidak akan'),
    ],
    vocab=[
        ('Gunung dan bentang alam', ['shizuoka', 'sangaku', 'sanmyaku', 'meisan', 'sanchou', 'sanroku']),
        ('Pemandangan pagi dan takzim', ['hyoukou', 'asahi', 'unkai', 'ogamu', 'aogu', 'kagayaki']),
    ],
    trace=['shizuoka', 'kagayaki'],
    spell=['sanchou', 'unkai'],
    patterns=[
        Pattern(
            'nara-dewa',
            'Nならでは: khas dan hanya ada di N',
            'N + ならでは(です) · N + ならではの + N',
            examples=['この景色は静岡ならではです', '静岡ならではの朝日の景色です'],
            body='Pola *Nならでは* menyoroti keistimewaan atau daya tarik yang *hanya* dimiliki *N* ("khas Shizuoka"). Saat menerangkan kata benda di belakangnya, tambahkan *の* menjadi *ならではの* (*静岡ならではの朝日の景色*), dan nuansanya hampir selalu positif.',
            tips=[
                'Di akhir kalimat, tambahkan です atau だ (*静岡ならではです*). Untuk menyebut "pemandangan khas N", sisipkan の di antara ならでは dan kata benda.',
                'Berbeda dari だけ yang sekadar berarti "hanya", ならでは membawa rasa kagum terhadap ciri unik suatu tempat, musim, atau orang.',
            ],
            exercise=[
                fill('この景色は静岡ならではです', 'ならでは', hint='khas / unik'),
                order('静岡ならではの朝日の景色です', ['静岡', 'ならではの', '朝日の', '景色です']),
                write('Tulis: "Ini pemandangan matahari terbit khas Shizuoka."', '静岡ならではの朝日の景色です'),
            ],
        ),
        Pattern(
            'ni-soui-nai',
            '〜にそういない: pasti demikian (dugaan kuat)',
            'V / いA(biasa) · なA / N + にそういない',
            examples=['山頂は寒いにそういありません', '山頂の輝きはきれいにそういありません'],
            body='Pola *にそういない* (sopan: *にそういありません*) menyatakan dugaan yang sangat kuat ("pasti ...") dalam ragam agak resmi. Bentuk ini menempel pada bentuk biasa kata kerja dan kata sifat *い* (*寒いにそういありません*), serta langsung pada akar kata sifat *な* dan kata benda (*きれいにそういありません*).',
            tips=[
                'Jangan sisipkan だ sebelum にそういない pada kata benda atau kata sifat な; langsung pakai akar seperti きれいにそういありません.',
                'Nuansanya lebih tegas dan resmi daripada はずだ, sering dipakai saat kamu yakin penuh berdasarkan logika atau pengalaman.',
            ],
            exercise=[
                fill('山頂は寒いにそういありません', 'にそういありません', hint='pasti (sopan)'),
                order('山頂の輝きはきれいにそういありません', ['山頂の', '輝きは', 'きれいに', 'そういありません']),
                write('Tulis: "Kilauan di puncak gunung itu pasti indah."', '山頂の輝きはきれいにそういありません'),
            ],
        ),
    ],
    kanji_words={
        '士': [('富士山', 'ふじさん', 'Gunung Fuji')],
        '岳': [('山岳', 'さんがく', 'pegunungan tinggi')],
        '拝': [('拝む', 'おがむ', 'menatap takzim, menyembah')],
        '仰': [('仰ぐ', 'あおぐ', 'menengadah, menghormati')],
        '輝': [('輝き', 'かがやき', 'kilauan, cahaya')],
    },
    dialog={
        'title': 'Pagi pertama menghadap Gunung Fuji',
        'intro': 'Perjalanan N2 dimulai di Shizuoka! Pagi-pagi sekali, Rina dan Tanaka menatap panorama Gunung Fuji yang menjulang di atas lautan awan.',
        'lines': [
            ('Tanaka', 'この景色は静岡ならではです'),
            ('Rina', '名山ならではの雲海の景色です'),
            ('Tanaka', '山頂は寒いにそういありません'),
            ('Rina', '山頂の輝きはきれいにそういありません'),
            ('Tanaka', 'さんろくの朝日もきれいにそういありません'),
        ],
        'questions': [
            ask('Apa kesan Rina saat melihat lautan awan di sekitar gunung?', 'Itu adalah pemandangan lautan awan khas gunung terkenal (名山ならではの雲海の景色です).'),
            ask('Bagaimana perkiraan Tanaka tentang suhu di puncak gunung?', 'Di puncak gunung itu pasti terasa dingin (山頂は寒いにそういありません).'),
        ],
    },
    culture=[
        (
            'Shizuoka, gerbang selatan Gunung Fuji',
            'Prefektur Shizuoka menghadap langsung ke sisi selatan 富士山 (3.776 m). Pada pagi musim gugur dan dingin yang cerah, siluet puncak bersalju terlihat jelas dari stasiun, pesisir, hingga bukit Nihondaira.',
        ),
        (
            'Goraiko dan memandang Fuji dengan takzim',
            'Sejak lama orang Jepang menyebut matahari terbit dari puncak gunung tinggi sebagai *goraiko* dan menatapnya dengan penuh rasa hormat (*ogamu*). Kamu bisa memulai tahap N2 ini sambil membayangkan hangatnya cahaya pagi di lereng Shizuoka.',
        ),
    ],
    final=[
        read('名山ならではの雲海の景色です'),
        read('さんろくの朝日もきれいにそういありません'),
        write('Tulis: "Ini adalah pemandangan yang khas Shizuoka."', 'この景色は静岡ならではです'),
        kanji_write(('ふじさん', '富士山'), ('さんがく', '山岳'), ('おがむ', '拝む'), ('あおぐ', '仰ぐ'), ('かがやき', '輝き')),
    ],
    can=[
        'mengungkapkan daya tarik khas suatu hal memakai Nならでは',
        'menyatakan dugaan sangat kuat dengan 〜にそういない',
        'membaca dan menulis kanji 士 岳 拝 仰 輝',
    ],
)
