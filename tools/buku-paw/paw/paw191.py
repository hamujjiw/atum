from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-191',
    series='Shizuoka · Tahap 12 · Sehat & Pamit',
    goals=[
        'menyatakan tindakan yang tetap jalan tanpa peduli N memakai Nをよそに',
        'mengungkapkan sikap tanpa memedulikan sekitar dengan Nもかまわず',
        'mengenal kosakata pegal tubuh, air mata, kelembapan, embun pagi, dan cuaca',
        'membaca dan menulis 5 kanji N2: 涙 肩 腰 湿 乾',
    ],
    warmup=[
        fill('今はねているばあいではありません', 'ばあいではありません', lead='Lengkapi:', hint='bukan waktunya'),
        fill('テストの朝、わらっているばあいではありません', 'ばあいではありません', lead='Lengkapi:', hint='bukan waktunya'),
        fill('血がでたら、部屋でまってはいられません', 'はいられません', lead='Lengkapi:', hint='tak bisa terus'),
    ],
    vocab=[
        ('Perasaan dan pegal tubuh', ['namida', 'namidame', 'kata', 'katakori', 'koshi', 'youtsuu']),
        ('Kelembapan, hujan, dan embun', ['shikke', 'niwakaame', 'kawaku', 'kandenchi', 'asatsuyu', 'roten']),
    ],
    trace=['katakori', 'asatsuyu'],
    spell=['namida', 'shikke'],
    patterns=[
        Pattern(
            'wo-yoso-ni',
            'Nをよそに: mengabaikan perasaan atau nasihat N',
            'N(perasaan / kekhawatiran / nasihat) + をよそに',
            examples=['かぞくの心配をよそに、働きます', '医者のちゅういをよそに、運動します'],
            body='Pola *Nをよそに* berarti seseorang tetap menjalankan tindakannya *tanpa menghiraukan* kekhawatiran, nasihat, atau perasaan *N* (*かぞくの心配をよそに* = mengabaikan kekhawatiran keluarga). Kata *よそ* menyiratkan "menganggapnya seperti urusan tempat lain".',
            tips=[
                'Pola ini umumnya dipakai untuk menggambarkan tindakan orang ketiga dengan nada heran, prihatin, atau sedikit mengkritik.',
                'N di depan biasanya berupa reaksi atau nasihat orang lain, seperti 心配, 涙, atau ちゅうい.',
            ],
            exercise=[
                fill('かぞくの心配をよそに、働きます', 'をよそに', hint='mengabaikan'),
                order('医者のちゅういをよそに、運動します', ['医者の', 'ちゅういを', 'よそに、', '運動します']),
                write('Tulis: "Mengabaikan nasihat dokter, dia olahraga."', '医者のちゅういをよそに、運動します'),
            ],
        ),
        Pattern(
            'mo-kamawazu',
            'Nもかまわず: tanpa peduli pada N',
            'N(gangguan / cuaca / pandangan) + もかまわず',
            examples=['今日はにわかあめもかまわず、はしりました', '朝露もかまわず、あるきました'],
            body='Pola *Nもかまわず* menyatakan kamu melakukan sesuatu *tanpa memedulikan* gangguan, cuaca, atau hal yang biasanya dihindari (*朝露もかまわず* = tanpa peduli embun pagi). Nuansanya menonjolkan fokus penuh atau sikap tidak gentar pada kondisi luar.',
            tips=[
                'Bedakan dari をよそに: をよそに mengabaikan perasaan atau pendapat orang lain, sedangkan もかまわず mengabaikan gangguan fisik atau sekitar (hujan, lembap, tatapan).',
                'Biasanya tidak perlu menambahkan partikel に atau が sebelum もかまわず; langsung tempelkan pada kata benda.',
            ],
            exercise=[
                fill('今日はにわかあめもかまわず、はしりました', 'もかまわず', hint='tanpa peduli'),
                order('朝露もかまわず、あるきました', ['朝露も', 'かまわず、', 'あるきました']),
                write('Tulis: "Tanpa peduli embun pagi, saya berjalan."', '朝露もかまわず、あるきました'),
            ],
        ),
    ],
    kanji_words={
        '涙': [('涙', 'なみだ', 'air mata')],
        '肩': [('肩', 'かた', 'bahu, pundak')],
        '腰': [('腰', 'こし', 'pinggang')],
        '湿': [('湿気', 'しっけ', 'hawa lembap')],
        '乾': [('乾く', 'かわく', 'mengering')],
    },
    dialog={
        'title': 'Pagi berembun sebelum hari terakhir',
        'intro': 'Sambil berjalan santai di pagi yang lembap dengan embun tipis, Rina dan Tanaka mengobrol tentang pentingnya mendengar nasihat kesehatan dan cuaca Shizuoka.',
        'lines': [
            ('Rina', '朝露もかまわず、あるきました'),
            ('Tanaka', '今日はにわかあめもかまわず、はしりました'),
            ('Rina', '湿気もかまわず、窓をあけました'),
            ('Tanaka', '医者のちゅういをよそに、運動します'),
            ('Rina', 'かぞくの心配をよそに、働きます'),
        ],
        'questions': [
            ask('Apa yang dilakukan Tanaka meski turun hujan rintik mendadak?', 'Ia tetap berlari (今日はにわかあめもかまわず、はしりました).'),
            ask('Apa yang dilakukan Rina meski hawa sedang lembap?', 'Ia tetap membuka jendela (湿気もかまわず、窓をあけました).'),
        ],
    },
    culture=[
        (
            'Iklim Pasifik Shizuoka yang hangat dan lembap',
            'Menghadap Samudra Pasifik, Shizuoka jarang turun salju di dataran rendah saat musim dingin, tetapi terasa cukup lembap pada musim hujan (*tsuyu*). Banyak rumah membuka jendela pada pagi hari agar sirkulasi udara tetap segar.',
        ),
        (
            'Kapan embun pagi menyelimuti kebun dan taman',
            'Perbedaan suhu antara malam pegunungan dan pagi cerah membuat embun pagi (*asatsuyu*) sering membasahi daun teh serta rerumputan taman di Shizuoka. Sepatu tahan air ringan sangat membantu jika kamu gemar berjalan pagi.',
        ),
    ],
    final=[
        read('母の涙をよそに、行きました'),
        read('湿気もかまわず、窓をあけました'),
        write('Tulis: "Mengabaikan kekhawatiran keluarga, dia bekerja."', 'かぞくの心配をよそに、働きます'),
        kanji_write(('なみだ', '涙'), ('かた', '肩'), ('こし', '腰'), ('しっけ', '湿気'), ('かわく', '乾く')),
    ],
    can=[
        'menyatakan tindakan yang mengabaikan perasaan atau nasihat memakai Nをよそに',
        'mengungkapkan tindakan tanpa peduli gangguan sekitar dengan Nもかまわず',
        'membaca dan menulis kanji 涙 肩 腰 湿 乾',
    ],
)
