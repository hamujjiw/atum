from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-263',
    series='Sendai · Tahap 12 · Tanabata & Puncak',
    goals=[
        'menyatakan suatu hasil sepenuhnya bergantung pada kondisi atau keputusan N memakai Nいかんで',
        'menyatakan sesuatu dipakai sebagai pengganti atau ditukar dengan N memakai Nにかえて',
        'mengenal kosakata penghasilan, ekonomi, serta persiapan festival Tanabata Sendai',
        'membaca dan menulis 5 kanji N2: 賃 稼 債 票 貴',
    ],
    warmup=[
        fill('今となっては、診療所へいくしかありません', 'となっては', lead='Lengkapi:', hint='kalau sudah begini'),
        fill('体をこわしてまで、お金を稼ぐ必要はありません', 'てまで', lead='Lengkapi:', hint='sampai rela'),
        fill('高い運賃をはらってまで、遠い店へいきません', 'てまで', lead='Lengkapi:', hint='sampai bayar'),
    ],
    vocab=[
        ('Ekonomi dan kerja', ['kasegi', 'shotoku', 'roudou', 'fukeiki', 'saimu', 'fusai']),
        ('Tanabata dan berharga', ['tanabata', 'tanzaku', 'fukinagashi', 'amanogawa', 'kichou', 'kichouhin']),
    ],
    trace=['kasegi', 'tanabata'],
    spell=['tanzaku', 'kichou'],
    patterns=[
        Pattern(
            'ikan-de',
            'Nいかんで: bergantung sepenuhnya pada N',
            'N (usaha / situasi / hasil) + いかんで、 + hasil yang berubah',
            examples=['毎日の努力いかんで、稼ぎはかわります', '不景気のじょうきょういかんで、賃金がきまります'],
            body='Pola *いかんで* berarti *"tergantung pada N"* atau *"ditentukan oleh N"*. Gayanya resmi dan tegas, dipakai untuk menunjukkan bahwa suatu hasil dapat berubah ke arah berbeda sesuai kondisi, usaha, atau keputusan yang diambil.',
            tips=[
                'Tempelkan いかんで langsung ke kata benda (努力いかんで, じょうきょういかんで, 処方いかんで) tanpa partikel の.',
                'Sering berpasangan dengan kata kerja penentuan hasil seperti かわります ("berubah") atau きまります ("ditentukan").',
            ],
            exercise=[
                fill('毎日の努力いかんで、稼ぎはかわります', 'いかんで', hint='tergantung pada'),
                order('不景気のじょうきょういかんで、賃金がきまります', ['不景気の', 'じょうきょういかんで、', '賃金が', 'きまります']),
                write('Tulis: "Tergantung situasi ekonomi, upah akan ditentukan."', '不景気のじょうきょういかんで、賃金がきまります'),
            ],
        ),
        Pattern(
            'ni-kaete',
            'Nにかえて: sebagai ganti N',
            'N (hal yang digantikan) + にかえて、 + hal pengganti',
            examples=['手紙にかえて、たんざくに願いをかきます', 'プレゼントにかえて、貴重な写真をおくります'],
            body='Pola *にかえて* berarti *"sebagai pengganti N"*, dipakai saat kamu mengganti benda, ucapan, atau cara yang lazim dengan sesuatu yang lebih bermakna atau sesuai suasana. Gayanya lembut, santun, dan sering dipakai dalam salam atau acara.',
            tips=[
                'Bedakan susunannya: N di depan にかえて adalah hal yang *digantikan*, sedangkan setelah koma adalah *penggantinya*.',
                'Sangat alami untuk kartu ucapan, pidato singkat, atau hadiah penuh makna seperti 写真 dan 花.',
            ],
            exercise=[
                fill('手紙にかえて、たんざくに願いをかきます', 'にかえて', hint='sebagai ganti'),
                order('プレゼントにかえて、貴重な写真をおくります', ['プレゼント', 'にかえて、', '貴重な写真を', 'おくります']),
                write('Tulis: "Sebagai ganti hadiah, saya kirim foto berharga."', 'プレゼントにかえて、貴重な写真をおくります'),
            ],
        ),
    ],
    kanji_words={
        '賃': [('賃金', 'ちんぎん', 'upah pekerja')],
        '稼': [('稼ぐ', 'かせぐ', 'mencari nafkah')],
        '債': [('債務', 'さいむ', 'kewajiban utang')],
        '票': [('投票', 'とうひょう', 'pemungutan suara')],
        '貴': [('貴重', 'きちょう', 'sangat berharga')],
    },
    dialog={
        'title': 'Menulis harapan di kertas tanzaku',
        'intro': 'Sambil berjalan di lorong belanja Sendai yang mulai dihias menjelang Tanabata, Rina dan Tanaka berbincang soal usaha harian lalu menulis harapan di kertas tanzaku.',
        'lines': [
            ('Tanaka', '毎日の努力いかんで、稼ぎはかわります'),
            ('Rina', '不景気のじょうきょういかんで、賃金がきまります'),
            ('Tanaka', '処方いかんで、治療のけっかがかわります'),
            ('Rina', '手紙にかえて、たんざくに願いをかきます'),
            ('Tanaka', '言葉にかえて、きれいな花をわたします'),
        ],
        'questions': [
            ask('Apa yang menentukan hasil penghasilan dan pengobatan menurut Tanaka?', 'Penghasilan tergantung usaha tiap hari, dan hasil pengobatan tergantung resep obat (処方いかんで、治療のけっかがかわります).'),
            ask('Apa yang dilakukan Rina sebagai pengganti surat?', 'Ia menulis harapan di kertas tanzaku (手紙にかえて、たんざくに願いをかきます).'),
        ],
    },
    culture=[
        (
            'Denyut ekonomi lorong belanja Sendai',
            'Pusat perdagangan Sendai dipusatkan di *shotengai* (lorong belanja beratap) panjang seperti Clis Road dan Ichibancho. Selain menjadi nadi usaha lokal sepanjang tahun, langit-langit lorong inilah panggung utama hiasan Tanabata setiap Agustus.',
        ),
        (
            'Menulis harapan di kertas tanzaku',
            'Menjelang festival Tanabata, warga menulis doa dan cita-cita di secarik kertas warna-warni bernama *tanzaku* lalu menggantungnya pada ranting bambu. Tradisi ini konon bermula dari kisah pertemuan dua bintang di seberang galaksi Bima Sakti (*amanogawa*).',
        ),
    ],
    final=[
        read('処方いかんで、治療のけっかがかわります'),
        read('手紙にかえて、たんざくに願いをかきます'),
        write('Tulis: "Sebagai ganti kata-kata, saya serahkan bunga."', '言葉にかえて、きれいな花をわたします'),
        kanji_write(('ちんぎん', '賃金'), ('かせぐ', '稼ぐ'), ('さいむ', '債務'), ('とうひょう', '投票'), ('きちょう', '貴重')),
    ],
    can=[
        'menyatakan hasil yang bergantung pada suatu kondisi memakai Nいかんで',
        'mengungkapkan sesuatu sebagai pengganti hal lain memakai Nにかえて',
        'membaca dan menulis kanji 賃 稼 債 票 貴',
    ],
)
