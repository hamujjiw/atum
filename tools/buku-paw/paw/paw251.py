from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-251',
    series='Sendai · Tahap 6 · Zao & Satwa',
    goals=[
        'menyatakan kelanjutan acara atau laporan tepat setelah N secara resmi memakai Nにひきつづき',
        'menyatakan suatu tempat atau hal selalu berlimpah dan tak pernah kurang N memakai Nにことかかない',
        'mengenal kosakata ruang washitsu, benang sutra, serta alam Gunung Zao dan satwa',
        'membaca dan menulis 5 kanji N2: 棚 袖 帯 絹 毛',
    ],
    warmup=[
        fill('別棟をふくめて、この旅館には三つの建物があります', 'をふくめて', lead='Lengkapi:', hint='termasuk'),
        fill('廊下につづいて、長い回廊が庭までひろがります', 'につづいて', lead='Lengkapi:', hint='menyambung'),
        fill('床の間につづいて、戸棚のそうじもていねいにしました', 'につづいて', lead='Lengkapi:', hint='seusai'),
    ],
    vocab=[
        ('Ruang dan sutra', ['fusuma', 'washitsu', 'hiroma', 'yane', 'ikegaki', 'nagasode']),
        ('Zao dan satwa', ['zao', 'kinuito', 'tsume', 'torinosu', 'kuma', 'ke-fur']),
    ],
    trace=['washitsu', 'zao'],
    spell=['hiroma', 'kuma'],
    patterns=[
        Pattern(
            'ni-hikitsuzuki',
            'Nにひきつづき: melanjutkan / menyusul N',
            'N + にひきつづき、 + acara / tindakan lanjutan',
            examples=['去年にひきつづき、今年も和室でお茶をのみます', '屋根にひきつづき、ふすまとしょうじもあたらしくしました'],
            body='Pola *にひきつづき* berarti *"melanjutkan N"* atau *"menyusul tepat setelah N"*. Maknanya dekat dengan *につづいて*, tetapi terasa lebih resmi dan rapi, sehingga sering dipakai dalam pengumuman, pemanduan pameran, atau laporan rutin tahunan.',
            tips=[
                'Sering berpasangan dengan waktu berulang (去年 → 今年) atau rangkaian acara yang tanpa jeda panjang.',
                'Karena bentuk にひきつづき bergaya resmi, hindari memakainya untuk obrolan santai sehari-hari.',
            ],
            exercise=[
                fill('去年にひきつづき、今年も和室でお茶をのみます', 'にひきつづき', hint='melanjutkan'),
                order('屋根にひきつづき、ふすまとしょうじもあたらしくしました', ['屋根にひきつづき、', 'ふすまと', 'しょうじも', 'あたらしくしました']),
                write('Tulis: "Menyusul atap, fusuma dan shoji juga diperbarui."', '屋根にひきつづき、ふすまとしょうじもあたらしくしました'),
            ],
        ),
        Pattern(
            'ni-kotokakanai',
            'Nにことかかない: tidak pernah kekurangan N',
            'N (hal yang melimpah) + にことかかない (sopan: にことかきません)',
            examples=['蔵王の山はきれいな景色にことかきません', '仙台の旅行はおいしい食べ物とお土産にことかきません'],
            body='Pola *にことかかない* secara harfiah berarti "tidak kekurangan bahan untuk urusan N", yakni menyatakan bahwa sesuatu *selalu melimpah, kaya pilihan, dan mudah dijumpai*. Ungkapan ini sering dipakai untuk memuji daya tarik wisata atau alam.',
            tips=[
                'Meskipun berakhiran negatif (かかない), makna keseluruhannya positif: selalu cukup dan banyak pilihannya.',
                'Cocok untuk memuji tempat wisata: 景色 ("pemandangan"), 食べ物 ("makanan"), atau 場所 ("tempat").',
            ],
            exercise=[
                fill('蔵王の山はきれいな景色にことかきません', 'にことかきません', hint='tak pernah kekurangan'),
                order('仙台の旅行はおいしい食べ物とお土産にことかきません', ['仙台の旅行は', 'おいしい食べ物と', 'お土産', 'にことかきません']),
                write('Tulis: "Wisata Sendai tak pernah kurang makanan dan suvenir."', '仙台の旅行はおいしい食べ物とお土産にことかきません'),
            ],
        ),
    ],
    kanji_words={
        '棚': [('棚', 'たな', 'rak')],
        '袖': [('袖', 'そで', 'lengan baju')],
        '帯': [('帯', 'おび', 'sabuk kain kimono')],
        '絹': [('絹糸', 'きぬいと', 'benang sutra')],
        '毛': [('毛', 'け', 'bulu, rambut hewan')],
    },
    dialog={
        'title': 'Dari ruang teh menuju Gunung Zao',
        'intro': 'Usai menikmati teh di ruang washitsu yang baru direnovasi, Tanaka memandu Rina melihat pameran paviliun sambil membicarakan rencana kunjungan ke Gunung Zao.',
        'lines': [
            ('Tanaka', '去年にひきつづき、今年も和室でお茶をのみます'),
            ('Rina', '屋根にひきつづき、ふすまとしょうじもあたらしくしました'),
            ('Tanaka', '広間にひきつづき、別棟の展示もあんないします'),
            ('Rina', '仙台の旅行はおいしい食べ物とお土産にことかきません'),
            ('Tanaka', '蔵王の山はきれいな景色にことかきません'),
        ],
        'questions': [
            ask('Bagian bangunan apa saja yang diperbarui setelah atap?', 'Fusuma dan shoji juga diperbarui (屋根にひきつづき、ふすまとしょうじもあたらしくしました).'),
            ask('Mengapa wisata Sendai dan Gunung Zao menarik menurut Rina dan Tanaka?', 'Sendai tak pernah kekurangan makanan enak dan suvenir, sedangkan Gunung Zao tak pernah kekurangan pemandangan indah.'),
        ],
    },
    culture=[
        (
            'Washitsu, fusuma, dan pagar tanaman hidup',
            'Ruang *washitsu* berlantai tatami mudah disesuaikan luasnya karena pintu geser *fusuma* bisa dibuka lebar. Di luar rumah, banyak keluarga Tohoku menanam *ikegaki* (pagar tanaman hidup) yang menahan angin dingin sekaligus mempercantik halaman.',
        ),
        (
            'Sendai-hira, sutra halus warisan Miyagi',
            'Sendai memiliki warisan tenun sutra bergaris bernama *Sendai-hira* yang ditenun dari benang sutra (*kinuito*) pilihan sejak zaman Edo. Kainnya terkenal lentur, tidak mudah kusut, dan diakui sebagai aset budaya takbenda penting Jepang.',
        ),
    ],
    final=[
        read('去年にひきつづき、今年も和室でお茶をのみます'),
        read('蔵王の山はきれいな景色にことかきません'),
        write('Tulis: "Hutan Zao tak pernah kurang tempat lihat sarang."', '蔵王の森は鳥の巣をみる場所にことかきません'),
        kanji_write(('たな', '棚'), ('そで', '袖'), ('おび', '帯'), ('きぬいと', '絹糸'), ('け', '毛')),
    ],
    can=[
        'menyatakan kelanjutan kegiatan secara resmi memakai Nにひきつづき',
        'mengungkapkan sesuatu yang selalu melimpah memakai Nにことかかない',
        'membaca dan menulis kanji 棚 袖 帯 絹 毛',
    ],
)
