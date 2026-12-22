from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-247',
    series='Sendai, Tahap 4: Musim Tohoku',
    goals=[
        'menggambarkan kejadian kedua yang langsung terjadi sebelum V selesai memakai VたかVないかのうちに',
        'menyatakan tindakan yang langsung disusul hal berulang tak diinginkan memakai Vたそばから',
        'mengenal kosakata embun beku, kalender tradisional, langit senja, dan sekejap waktu',
        'membaca dan menulis 5 kanji N2: 霜 嵐 虹 溶 暦',
    ],
    warmup=[
        fill('松島が人気なのは、驚くにあたりません', 'にあたりません', lead='Lengkapi:', hint='tak mengherankan'),
        fill('遊覧船は安全なので、心配するにあたりません', 'にあたりません', lead='Lengkapi:', hint='tak perlu'),
        fill('朝の光は松島の海とあいまってすばらしいです', 'とあいまって', lead='Lengkapi:', hint='berpadu dengan'),
    ],
    vocab=[
        ('Embun beku dan langit', ['shimo', 'shimobashira', 'hatsushimo', 'tokasu', 'nijiiro', 'yoizora']),
        ('Waktu dan bayangan', ['koyomi', 'kyuureki', 'koyoi', 'shunkan', 'isshun', 'hikage', 'kokage']),
    ],
    trace=['shimo', 'koyomi'],
    spell=['hikage', 'tokasu'],
    patterns=[
        Pattern(
            'ka-nai-ka',
            'VたかVないかのうちに: baru saja / hampir sebelum selesai V',
            'Vた (atau V kamus) + か + Vないかのうちに、 + kejadian seketika',
            examples=['窓を開けたか開けないかのうちに、霜が見えました', '雨がやんだかやまないかのうちに、空に虹が出ました'],
            body='Pola *VたかVないかのうちに* menyatakan kejadian kedua berlangsung *hampir seketika*, seolah-olah aksi pertama belum selesai dilakukan. Kata kerja yang sama diulang dalam bentuk *た* lalu bentuk *ない* (*開けたか開けないかのうちに*). Kalimat belakang biasanya berupa hal yang di luar kendali atau muncul tiba-tiba, dan umumnya berbentuk lampau.',
            tips=[
                'Bagian belakang tidak memakai kalimat ajakan atau perintah; gunakan peristiwa yang langsung tampak atau terjadi.',
                'Bentuk Vた + か + Vないかのうちに mengulang kata kerja yang sama (開けたか開けないかのうちに, やんだかやまないかのうちに) dengan jeda waktu yang amat tipis.',
            ],
            exercise=[
                fill('窓を開けたか開けないかのうちに、霜が見えました', 'か開けないかのうちに', hint='belum sempat penuh'),
                order('雨がやんだかやまないかのうちに、空に虹が出ました', ['雨がやんだ', 'かやまないかのうちに、', '空に', '虹が出ました']),
                write('Tulis: "Baru saja hujan berhenti, pelangi muncul di langit."', '雨がやんだかやまないかのうちに、空に虹が出ました'),
            ],
        ),
        Pattern(
            'soba-kara',
            'Vたそばから: baru saja V, langsung ... lagi',
            'Vた + そばから、 + kejadian berulang yang langsung menyusul',
            examples=['雪は降ったそばから、太陽の光でとけます', 'きゅうれきの言葉は覚えたそばから、忘れてしまいます'],
            body='Pola *そばから* menggambarkan sesuatu yang *berulang kali langsung disusul* kejadian lain begitu selesai dilakukan, misalnya baru hafal langsung lupa atau baru turun langsung mencair. Sering terselip rasa repot, pasrah, atau heran.',
            tips=[
                'Berbeda dari VたかVないかのうちに yang merujuk satu momen, そばから menekankan pengulangan berkali-kali.',
                'Sering berpasangan dengan 〜てしまいます untuk menegaskan rasa kesal ringan atau sayang karena hasilnya hilang lagi.',
            ],
            exercise=[
                fill('雪は降ったそばから、太陽の光でとけます', 'そばから', hint='baru saja ... langsung'),
                order('きゅうれきの言葉は覚えたそばから、忘れてしまいます', ['きゅうれきの言葉は', '覚えたそばから、', '忘れてしまいます']),
                write('Tulis: "Baru saja hafal istilah kalender lama, langsung lupa."', 'きゅうれきの言葉は覚えたそばから、忘れてしまいます'),
            ],
        ),
    ],
    kanji_words={
        '霜': [('霜', 'しも', 'embun beku')],
        '嵐': [('嵐', 'あらし', 'badai')],
        '虹': [('虹', 'にじ', 'pelangi')],
        '溶': [('溶かす', 'とかす', 'mencairkan, melarutkan')],
        '暦': [('暦', 'こよみ', 'kalender tradisional')],
    },
    dialog={
        'title': 'Pagi berembun beku di Tohoku',
        'intro': 'Pada pagi dingin yang cerah di Sendai, Rina membuka jendela kamar lalu berbincang dengan Tanaka tentang embun beku pertama dan istilah kalender tradisional.',
        'lines': [
            ('Rina', '窓を開けたか開けないかのうちに、霜が見えました'),
            ('Tanaka', '初霜はおりたそばから、朝の風できえます'),
            ('Rina', '太陽が出たか出ないかのうちに、霜がとけました'),
            ('Tanaka', '朝の光は松島の海とあいまってすばらしいです'),
            ('Rina', '雨がやんだかやまないかのうちに、空に虹が出ました'),
        ],
        'questions': [
            ask('Apa yang langsung terlihat saat Rina membuka jendela?', 'Embun beku (窓を開けたか開けないかのうちに、霜が見えました).'),
            ask('Mengapa embun beku dan embun beku pertama cepat hilang?', 'Embun beku pertama hilang ditiup angin pagi, dan sisanya langsung mencair begitu matahari terbit.'),
        ],
    },
    culture=[
        (
            'Hatsushimo dan shimobashira di pagi dingin',
            'Saat suhu pagi Tohoku turun mendekati titik beku, warga menyambut *hatsushimo* (embun beku pertama) yang memutihkan atap dan rumput. Di tanah lembap, air membeku menjadi *shimobashira*, kristal es tipis menyerupai pilar kecil.',
        ),
        (
            'Kyuureki dan jadwal festival Tohoku',
            'Meski Jepang memakai kalender Masehi sejak 1873, *kyuureki* (kalender bulan lama) masih menuntun banyak tradisi daerah. Karena itu, Sendai Tanabata dirayakan awal Agustus (sebulan lebih lambat dari 7 Juli) agar selaras dengan musim lama.',
        ),
    ],
    final=[
        read('太陽が出たか出ないかのうちに、霜がとけました'),
        read('きゅうれきの言葉は覚えたそばから、忘れてしまいます'),
        write('Tulis: "Baru saja salju turun, langsung cair kena mentari."', '雪は降ったそばから、太陽の光でとけます'),
        kanji_write(('しも', '霜'), ('あらし', '嵐'), ('にじ', '虹'), ('とかす', '溶かす'), ('こよみ', '暦')),
    ],
    can=[
        'menyatakan kejadian seketika sebelum aksi pertama selesai memakai VたかVないかのうちに',
        'mengungkapkan hal berulang yang langsung menyusul aksi memakai Vたそばから',
        'membaca dan menulis kanji 霜 嵐 虹 溶 暦',
    ],
)
