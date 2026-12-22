import {
  B,
  C,
  N,
  R,
  W,
  Y,
  bb,
  cc,
  dot,
  ell,
  eye,
  fill,
  g3,
  gg,
  line,
  nn,
  r,
  rr,
  yy,
} from './pena.mjs'

// Cara ingat kanji. `gambar`: kanji yang bentuknya memang gambar. `susun`: kanji dari beberapa bagian, tiap
// goresan diberi huruf bagiannya (a, b, c, atau titik kalau netral). Tanda *...* menebalkan arti kanjinya.
// Kanji yang ceritanya dipaksakan sengaja tidak ada di sini.
const gambar = (id, en, art, map) => ({ id, en, art, ...(map && { map }) })
const susun = (map, parts, id, en) => ({ map, parts, id, en })

const head = dot(55, 14, 10, r)
const ground = (y, c = nn) =>
  `<rect x="4" y="${y}" width="101" height="${105 - y}" rx="4" fill="${c}"/>`

export const KANJI = {
  // Fukuoka
  人: gambar(
    ['Orang jalan', 'Kepala di atas, dua kaki melangkah: *orang*.'],
    ['Someone walking', 'Head on top, two legs striding: a *person*.'],
    head + line('M8 101H100', gg, 6),
  ),
  名: susun(
    'aaabbb',
    [
      ['夕', 'senja', 'dusk'],
      ['口', 'mulut', 'mouth'],
    ],
    'Hari gelap, jadi sebutkan *nama*.',
    'It is getting dark, so say your *name*.',
  ),
  国: susun(
    'aabbbbba',
    [
      ['囗', 'batas', 'border'],
      ['玉', 'permata', 'jewel'],
    ],
    'Permata yang dijaga di dalam batas *negara*.',
    'A jewel guarded inside the *country* border.',
  ),
  何: susun(
    'aabbbbb',
    [
      ['亻', 'orang', 'person'],
      ['可', 'bisa', 'can'],
    ],
    'Orang ini bisa *apa*?',
    '*What* can this person do?',
  ),
  学: susun(
    'aaaaabbb',
    [
      ['', 'atap sekolah', 'school roof'],
      ['子', 'anak', 'child'],
    ],
    'Anak *belajar* di bawah atap sekolah.',
    'A child *learns* under the school roof.',
  ),
  生: gambar(
    ['Tunas', 'Tunas tumbuh dari tanah: *hidup* dan lahir.'],
    ['Sprout', 'A sprout rises from the soil: *life* and birth.'],
    ground(88) +
      ell(30, 34, 17, 8, gg, -30) +
      ell(78, 26, 19, 9, gg, -18) +
      ell(76, 54, 17, 7, g3, -10),
  ),
  本: susun(
    'aaaab',
    [
      ['木', 'pohon', 'tree'],
      ['', 'tanda di akar', 'root mark'],
    ],
    'Akar itu *asal* pohon. Kertas *buku* juga dari pohon.',
    'Roots are the *origin* of a tree, and *books* come from trees.',
  ),
  一: gambar(
    ['Satu batang', 'Satu garis: *satu*.'],
    ['One stick', 'One line: *one*.'],
    `<rect x="6" y="42" width="97" height="24" rx="12" fill="${nn}"/>`,
  ),
  二: gambar(
    ['Dua batang', 'Dua garis: *dua*.'],
    ['Two sticks', 'Two lines: *two*.'],
    `<rect x="16" y="18" width="77" height="22" rx="11" fill="${nn}"/><rect x="5" y="76" width="99" height="22" rx="11" fill="${nn}"/>`,
  ),
  三: gambar(
    ['Tiga batang', 'Tiga garis: *tiga*.'],
    ['Three sticks', 'Three lines: *three*.'],
    `<rect x="14" y="13" width="81" height="20" rx="10" fill="${nn}"/><rect x="20" y="43" width="69" height="20" rx="10" fill="${nn}"/><rect x="5" y="80" width="99" height="20" rx="10" fill="${nn}"/>`,
  ),
  四: susun(
    'aa..a',
    [['囗', 'kotak', 'box']],
    'Kotak itu sisinya *empat*.',
    'A box has *four* sides.',
  ),
  五: gambar(
    ['Angka 5', 'Garis atas, turun, lalu belok: mirip angka *5*.'],
    ['Number 5', 'Across, down, then a turn, just like a *5*.'],
    line('M82 20H46L38 54Q80 42 82 68T30 90', yy, 20),
  ),
  六: susun(
    'aabb',
    [
      ['亠', 'dua garis', 'two lines'],
      ['八', 'delapan', 'eight'],
    ],
    'Delapan ditutup dua garis: 8 dikurangi 2 jadi *enam*.',
    'Eight covered by two lines: 8 minus 2 is *six*.',
  ),
  七: gambar(
    ['Angka 7 terbalik', 'Balik kanjinya, kelihatan angka *7*.'],
    ['Upside-down 7', 'Flip it over and you see a *7*.'],
    line('M48 14V88H88', yy, 20),
  ),
  八: gambar(
    ['Dibagi dua', 'Dua garis saling menjauh. *Delapan* gampang dibagi dua.'],
    ['Split in two', 'Two lines move apart. *Eight* splits evenly.'],
    fill('M46 22A36 36 0 0 0 10 58A36 36 0 0 0 46 94Z', yy) +
      fill('M64 14A38 38 0 0 1 102 52A38 38 0 0 1 64 90Z', yy),
  ),
  九: gambar(
    ['Hampir sepuluh', 'Mirip 十 (10) tapi bengkok: kurang satu, *sembilan*.'],
    ['Almost ten', 'Like 十 (10) but bent: one short, so *nine*.'],
    line('M46 12V98M8 42H100', yy, 18),
  ),
  十: gambar(
    ['Angka Romawi X', 'Putar X (10) sedikit, jadi *sepuluh*.'],
    ['Roman numeral X', 'Turn the X (10) a little and you get *ten*.'],
    line('M24 20L86 88M86 20L24 88', yy, 16),
  ),
  円: gambar(
    ['Loket bank', 'Loket tempat menukar uang *yen*.'],
    ['Bank counter', 'The counter where you get your *yen*.'],
    fill('M54 0L104 17H5Z', nn) +
      dot(38, 80, 11, Y) +
      dot(66, 80, 11, Y) +
      line('M38 74V86M66 74V86', W, 3),
  ),
  百: susun(
    'abbbbb',
    [
      ['一', 'satu', 'one'],
      ['白', 'putih', 'white'],
    ],
    'Satu nenek berambut putih, umurnya *seratus*.',
    'One granny with white hair, aged one *hundred*.',
  ),
  千: susun(
    'abb',
    [
      ['', 'coretan', 'extra stroke'],
      ['十', 'sepuluh', 'ten'],
    ],
    'Sepuluh ditambah coretan, langsung jadi *seribu*.',
    'Add one stroke to ten and it jumps to a *thousand*.',
  ),
  水: gambar(
    ['Aliran air', '*Air* mengalir di tengah, cipratannya di kiri dan kanan.'],
    ['Stream', '*Water* runs down the middle and splashes both ways.'],
    fill('M40 8H68V92Q54 106 40 92Z', bb) +
      dot(14, 60, 7, B) +
      dot(94, 56, 7, B) +
      dot(26, 92, 5, B) +
      dot(84, 22, 5, B),
  ),
  食: gambar(
    ['Tudung saji', 'Tudung di atas, yang di bawah enak buat di*makan*.'],
    ['Food cover', 'Lift the cover: something good to *eat*.'],
    fill('M54 4Q96 14 104 52H4Q12 14 54 4Z', r) + fill('M22 60H88Q86 102 55 102T22 60Z', yy),
    'aabbbbbbb',
  ),
  飲: susun(
    'aaaaaaaabbbb',
    [
      ['食', 'makan', 'eat'],
      ['欠', 'mulut menganga', 'open mouth'],
    ],
    'Habis makan, buka mulut buat *minum*.',
    'After eating, open your mouth to *drink*.',
  ),
  大: gambar(
    ['Rentang tangan', 'Orang merentangkan tangan: sebesar ini! *Besar*.'],
    ['Arms out wide', 'Someone spreads their arms: this *big*!'],
    dot(50, 15, 11, r) + dot(12, 48, 8, r) + dot(94, 44, 8, r),
  ),
  小: gambar(
    ['Badan dirapatkan', 'Tangannya turun merapat, badannya jadi *kecil*.'],
    ['Tucked in', 'Arms pulled in close to look *small*.'],
    dot(55, 15, 10, r) + ell(55, 62, 24, 34, rr),
  ),
  高: gambar(
    ['Menara', 'Menara bertingkat yang *tinggi*.'],
    ['Tower', 'A *tall* tower with many floors.'],
    fill('M55 2L96 27H14Z', r) + fill('M30 27H80V56H30Z', yy) + fill('M16 56H98V105H16Z', nn),
  ),
  上: gambar(
    ['Di atas garis', 'Garis panjang itu tanah. Sisanya ada di *atas*.'],
    ['Above the line', 'The long line is the ground. The rest is *above* it.'],
    ground(88, gg) + fill('M55 2L72 24H38Z', Y),
  ),
  下: gambar(
    ['Di bawah garis', 'Garis panjang itu lantai. Sisanya ada di *bawah*.'],
    ['Below the line', 'The long line is the floor. The rest is *below* it.'],
    `<rect x="4" y="6" width="101" height="16" rx="4" fill="${gg}"/>` +
      fill('M55 108L72 86H38Z', Y),
  ),
  中: gambar(
    ['Tepat di tengah', 'Garis lurus menembus *tengah* kotak.'],
    ['Right in the centre', 'A straight line goes through the *middle* of the box.'],
    dot(55, 52, 46, rr) + dot(55, 52, 30, W) + dot(55, 52, 15, r),
  ),
  右: susun(
    'aabbb',
    [
      ['', 'tangan', 'hand'],
      ['口', 'mulut', 'mouth'],
    ],
    'Tangan yang menyuap ke mulut: *kanan*.',
    'The hand that brings food to your mouth: *right*.',
  ),
  左: susun(
    'aabbb',
    [
      ['', 'tangan', 'hand'],
      ['工', 'alat kerja', 'tool'],
    ],
    'Tangan satunya memegang alat kerja: *kiri*.',
    'The other hand holds the tool: *left*.',
  ),
  時: susun(
    'aaaabbbbbb',
    [
      ['日', 'matahari', 'sun'],
      ['寺', 'kuil', 'temple'],
    ],
    'Lonceng kuil berbunyi mengikuti matahari: *waktu*.',
    'The temple bell follows the sun to tell the *time*.',
  ),
  半: gambar(
    ['Dibelah tengah', 'Garis tegak membelahnya jadi *setengah*.'],
    ['Cut down the middle', 'The upright line cuts it in *half*.'],
    fill('M46 10A44 44 0 0 0 46 98Z', gg) + fill('M64 10A44 44 0 0 1 64 98Z', r),
  ),
  分: susun(
    'aabb',
    [
      ['八', 'terbelah', 'split'],
      ['刀', 'pisau', 'knife'],
    ],
    'Pisau memotong jam jadi *bagian* kecil: *menit*.',
    'A knife cuts the hour into small *parts*: *minutes*.',
  ),
  日: gambar(
    ['Matahari', 'Matahari bulat yang digambar kotak: *hari*.'],
    ['Sun', 'The round sun drawn as a box: a *day*.'],
    dot(56, 55, 43, yy) +
      dot(56, 55, 31, Y) +
      line(
        'M56 3V8M56 102V107M4 55H8M104 55H107M18 17L22 21M94 17L90 21M18 93L22 89M94 93L90 89',
        Y,
        5,
      ),
  ),
  月: gambar(
    ['Bulan sabit', '*Bulan* sabit dengan dua garis awan.'],
    ['Crescent moon', 'A crescent *moon* with two strips of cloud.'],
    fill('M78 6A50 50 0 1 0 78 104A62 62 0 0 1 78 6Z', Y) + dot(96, 22, 4, Y) + dot(100, 46, 3, Y),
  ),
  毎: susun(
    'aabbbb',
    [
      ['', 'topi', 'hat'],
      ['母', 'ibu', 'mother'],
    ],
    'Ibu memakai topinya *setiap* hari.',
    'Mum wears her hat *every* day.',
  ),
  朝: susun(
    '..aaaa..bbbb',
    [
      ['日', 'matahari', 'sun'],
      ['月', 'bulan', 'moon'],
    ],
    'Matahari terbit, bulannya masih kelihatan: *pagi*.',
    'The sun is up while the moon still shows: *morning*.',
  ),
  夜: susun(
    'aabbcccc',
    [
      ['亠', 'atap', 'roof'],
      ['亻', 'orang', 'person'],
      ['夕', 'senja', 'dusk'],
    ],
    'Senja lewat, orang masuk ke bawah atap: *malam*.',
    'After dusk, people go under a roof: *night*.',
  ),
  後: susun(
    'aaabbbccc',
    [
      ['彳', 'jalan', 'road'],
      ['幺', 'benang', 'thread'],
      ['夂', 'kaki', 'foot'],
    ],
    'Kaki terlilit benang, jadi jalannya di *belakang*.',
    'A foot caught in thread falls *behind* on the road.',
  ),
  曜: susun(
    'aaaabbbbbbcccccccc',
    [
      ['日', 'matahari', 'sun'],
      ['羽', 'sayap', 'wings'],
      ['隹', 'burung', 'bird'],
    ],
    'Matahari terbit, burung terbang: *hari* berganti.',
    'The sun rises, birds take off: a new *day of the week*.',
  ),
  間: susun(
    'aaaaaaaabbbb',
    [
      ['門', 'gerbang', 'gate'],
      ['日', 'matahari', 'sun'],
    ],
    'Sinar matahari masuk di *antara* dua daun gerbang.',
    'Sunlight slips *between* the two gate doors.',
  ),
  行: gambar(
    ['Persimpangan', 'Sampai di persimpangan, mau *pergi* ke mana?'],
    ['Crossroads', 'At the crossroads, where will you *go*?'],
    fill('M40 0H70V109H40Z', nn) +
      fill('M0 38H109V68H0Z', nn) +
      line('M55 4V32M55 76V106M4 53H34M76 53H106', W, 3),
  ),
  来: susun(
    'abbbbbb',
    [
      ['一', 'satu', 'one'],
      ['米', 'beras', 'rice'],
    ],
    'Satu karung beras *datang*.',
    'One sack of rice is *coming*.',
  ),
  駅: susun(
    'aaaaaaaaaabbbb',
    [
      ['馬', 'kuda', 'horse'],
      ['尺', 'jarak', 'distance'],
    ],
    'Dulu kuda berhenti tiap jarak tertentu: *stasiun*.',
    'Horses once stopped after a set distance: a *station*.',
  ),
  電: susun(
    'aaaaaaaabbbbb',
    [
      ['雨', 'hujan', 'rain'],
      ['', 'kilat', 'lightning'],
    ],
    'Kilat menyambar saat hujan: *listrik*.',
    'Lightning strikes in the rain: *electricity*.',
  ),
  車: gambar(
    ['Gerobak dari atas', 'Roda di dua ujung, kotak muatan di tengah: *mobil*.'],
    ['Cart from above', 'A wheel at each end and a box in between: a *car*.'],
    `<rect x="18" y="14" width="74" height="18" rx="9" fill="${B}"/><rect x="8" y="66" width="94" height="20" rx="10" fill="${B}"/><rect x="26" y="34" width="60" height="32" rx="4" fill="${yy}"/>`,
  ),
  見: susun(
    'aaaaabb',
    [
      ['目', 'mata', 'eye'],
      ['儿', 'kaki', 'legs'],
    ],
    'Mata yang punya kaki, keliling buat *melihat*.',
    'An eye with legs goes around to *see* things.',
  ),
  雨: gambar(
    ['Awan hujan', 'Titik air jatuh dari awan: *hujan*.'],
    ['Rain cloud', 'Drops fall from the cloud: *rain*.'],
    ell(54, 26, 50, 22, B) +
      dot(30, 16, 15, B) +
      dot(76, 14, 14, B) +
      [
        [34, 60],
        [34, 78],
        [74, 56],
        [74, 74],
      ]
        .map(([x, y]) => ell(x, y, 10, 8, cc))
        .join(''),
  ),
  天: susun(
    'abbb',
    [
      ['一', 'satu', 'one'],
      ['大', 'besar', 'big'],
    ],
    'Satu yang paling besar di atas kita: *langit*.',
    'The one big thing above us all: the *sky*.',
  ),
  気: susun(
    'aaaa..',
    [['气', 'uap', 'steam']],
    'Uap hangat mengepul di *udara*, bikin *semangat*.',
    'Warm steam fills the *air* and lifts your *spirit*.',
  ),
  // Hiroshima
  木: gambar(
    ['Pohon', 'Batang, dahan, dan akar: *pohon*.'],
    ['Tree', 'Trunk, branches, and roots: a *tree*.'],
    ground(96) + dot(54, 28, 25, gg) + dot(28, 42, 18, gg) + dot(81, 40, 18, gg),
  ),
  目: gambar(
    ['Mata tegak', '*Mata* yang diputar tegak, garisnya bola mata.'],
    ['Upright eye', 'An *eye* turned on its side, with the pupil inside.'],
    fill('M56 2Q104 55 56 108Q8 55 56 2Z', W) +
      line('M56 2Q104 55 56 108Q8 55 56 2Z', r, 4) +
      dot(56, 55, 18, C),
  ),
  先: susun(
    '....aa',
    [['儿', 'kaki', 'legs']],
    'Kakinya melangkah *lebih dulu* dari yang lain.',
    'These legs step out *ahead* of everyone.',
  ),
  語: susun(
    'aaaaaaabbbbccc',
    [
      ['言', 'kata', 'words'],
      ['五', 'lima', 'five'],
      ['口', 'mulut', 'mouth'],
    ],
    'Lima mulut mengucapkan kata: *bahasa*.',
    'Five mouths sharing words: a *language*.',
  ),
  話: susun(
    'aaaaaaabbbbbb',
    [
      ['言', 'kata', 'words'],
      ['舌', 'lidah', 'tongue'],
    ],
    'Kata keluar dari lidah saat *bicara*.',
    'Words roll off the tongue when you *talk*.',
  ),
  聞: susun(
    'aaaaaaaabbbbbb',
    [
      ['門', 'gerbang', 'gate'],
      ['耳', 'telinga', 'ear'],
    ],
    'Telinga menempel di gerbang buat *dengar*.',
    'An ear against the gate, trying to *hear*.',
  ),
  男: susun(
    'aaaaabb',
    [
      ['田', 'sawah', 'rice field'],
      ['力', 'tenaga', 'power'],
    ],
    'Yang mengerahkan tenaga di sawah: *laki-laki*.',
    'Using his power in the rice field: a *man*.',
  ),
  女: gambar(
    ['Duduk bersimpuh', '*Perempuan* duduk bersimpuh, kakinya menyilang.'],
    ['Kneeling', 'A *woman* kneeling with her legs crossed.'],
    dot(55, 14, 11, r) + ell(54, 98, 48, 9, gg),
  ),
  校: susun(
    'aaaabbbbbb',
    [
      ['木', 'kayu', 'wood'],
      ['交', 'bertukar', 'exchange'],
    ],
    'Bangunan kayu tempat bertukar ilmu: *sekolah*.',
    'A wooden building for exchanging ideas: a *school*.',
  ),
  店: susun(
    'aaabbbbb',
    [
      ['广', 'atap', 'roof'],
      ['占', 'menempati', 'occupy'],
    ],
    'Barang menempati rak di bawah atap: *toko*.',
    'Goods occupy the shelves under a roof: a *shop*.',
  ),
  休: susun(
    'aabbbb',
    [
      ['亻', 'orang', 'person'],
      ['木', 'pohon', 'tree'],
    ],
    'Orang bersandar di pohon: *istirahat*.',
    'A person leans on a tree to *rest*.',
  ),
  出: susun(
    'aaabb',
    [
      ['山', 'gunung', 'mountain'],
      ['凵', 'lubang', 'pit'],
    ],
    'Gunung muncul dari lubang: *keluar*.',
    'A mountain rises out of a pit: *going out*.',
  ),
  入: gambar(
    ['Pintu tenda', 'Pintu tendanya terbuka, ayo *masuk*.'],
    ['Tent flap', 'The tent is open, so come on *in*.'],
    fill('M50 10L106 100H2Z', gg) + fill('M54 50L76 100H34Z', nn),
  ),
  口: gambar(
    ['Mulut terbuka', '*Mulut* terbuka lebar: aaa!'],
    ['Open mouth', 'A *mouth* wide open: aah!'],
    ell(55, 55, 50, 38, r) + ell(55, 58, 34, 23, R) + ell(55, 70, 20, 10, rr),
  ),
  東: susun(
    'abbbbaaa',
    [
      ['木', 'pohon', 'tree'],
      ['日', 'matahari', 'sun'],
    ],
    'Matahari terbit di balik pohon: *timur*.',
    'The sun rises behind a tree in the *east*.',
  ),
  北: gambar(
    ['Saling membelakangi', 'Dua orang membelakangi angin dingin dari *utara*.'],
    ['Back to back', 'Two people turn their backs on the cold *north* wind.'],
    dot(38, 12, 9, bb) + dot(70, 12, 9, rr) + line('M4 100H105', cc, 7),
    'aaabb',
  ),
  書: susun(
    'aaaaaabbbb',
    [
      ['聿', 'kuas', 'brush'],
      ['曰', 'ucapan', 'speech'],
    ],
    'Kuas mencatat ucapan: *menulis*.',
    'A brush puts speech on paper: *writing*.',
  ),
  読: susun(
    'aaaaaaabbbbbbb',
    [
      ['言', 'kata', 'words'],
      ['売', 'jual', 'sell'],
    ],
    'Toko buku menjual kata buat di*baca*.',
    'A bookshop sells words for you to *read*.',
  ),
  山: gambar(
    ['Tiga puncak', '*Gunung* dengan puncak tertinggi di tengah.'],
    ['Three peaks', 'A *mountain* with its highest peak in the middle.'],
    fill('M2 92L22 46L38 72L55 6L72 72L90 40L107 92Z', gg) + fill('M55 6L62 32L55 27L48 32Z', W),
  ),
  川: gambar(
    ['Aliran sungai', 'Tiga aliran air yang turun bersama: *sungai*.'],
    ['Flowing river', 'Three streams running down together: a *river*.'],
    fill('M16 4Q28 50 2 105H104Q98 50 100 4Z', bb) + fill('M0 60Q8 70 4 105H0Z', gg),
  ),
  白: susun(
    'abbbb',
    [
      ['', 'kilau', 'glint'],
      ['日', 'matahari', 'sun'],
    ],
    'Kilau matahari yang silau kelihatan *putih*.',
    'The glint of the bright sun looks *white*.',
  ),
  少: susun(
    'aaab',
    [
      ['小', 'kecil', 'small'],
      ['', 'potongan', 'slice'],
    ],
    'Sudah kecil, dipotong lagi: tinggal *sedikit*.',
    'Already small, then sliced again: only a *few* left.',
  ),
  安: susun(
    'aaabbb',
    [
      ['宀', 'atap', 'roof'],
      ['女', 'perempuan', 'woman'],
    ],
    'Ada ibu di bawah atap rumah: hati *tenang*.',
    'Mum is home under the roof, so all is *calm*.',
  ),
  多: susun(
    'aaabbb',
    [
      ['夕', 'senja', 'dusk'],
      ['夕', 'senja', 'dusk'],
    ],
    'Senja demi senja lewat, harinya sudah *banyak*.',
    'Dusk after dusk goes by: *many* days.',
  ),
  赤: susun(
    'aaabbbb',
    [
      ['土', 'tanah', 'earth'],
      ['', 'nyala api', 'flames'],
    ],
    'Tanah yang dibakar api menyala *merah*.',
    'Earth heated by flames glows *red*.',
  ),
  花: susun(
    'aaabbbb',
    [
      ['艹', 'rumput', 'grass'],
      ['化', 'berubah', 'change'],
    ],
    'Rumput yang berubah jadi cantik: *bunga*.',
    'Grass that changes into something pretty: a *flower*.',
  ),
  子: gambar(
    ['Bayi dibedong', 'Kepala besar, tangan terbuka, kaki terbungkus: *anak*.'],
    ['Swaddled baby', 'Big head, open arms, wrapped legs: a *child*.'],
    ell(55, 74, 21, 33, bb) + dot(52, 25, 23, rr) + eye(45, 27, 3) + eye(59, 27, 3),
  ),
  魚: gambar(
    ['Ikan berdiri', 'Kepala di atas, sisik di tengah, ekor di bawah: *ikan*.'],
    ['Standing fish', 'Head on top, scales in the middle, tail below: a *fish*.'],
    fill('M55 2Q100 40 74 80L100 106H10L36 80Q10 40 55 2Z', cc) + eye(66, 26, 3),
    'aabbbbbcccc',
  ),
  // Okayama
  金: gambar(
    ['Emas terpendam', 'Butiran *emas* tersimpan di dalam tanah.'],
    ['Buried gold', 'Nuggets of *gold* lie hidden in the ground.'],
    fill('M54 2L107 58V104H2V58Z', nn) + dot(28, 80, 11, Y) + dot(80, 78, 11, Y),
  ),
  新: susun(
    'aaaaabbbbcccc',
    [
      ['立', 'berdiri', 'stand'],
      ['木', 'pohon', 'tree'],
      ['斤', 'kapak', 'axe'],
    ],
    'Pohon ditebang kapak, lalu tumbuh yang *baru*.',
    'An axe fells the standing tree and a *new* one grows.',
  ),
  空: susun(
    'aaaaabbb',
    [
      ['穴', 'lubang', 'hole'],
      ['工', 'alat kerja', 'tool'],
    ],
    'Alat mengeruk lubang sampai *kosong*, seluas *langit*.',
    'A tool digs the hole until it is *empty* as the *sky*.',
  ),
  手: gambar(
    ['Telapak tangan', 'Jari di kiri dan kanan, lengan di tengah: *tangan*.'],
    ['Open hand', 'Fingers left and right, the arm in the middle: a *hand*.'],
    ell(54, 48, 40, 34, rr) +
      fill('M44 74H70V108H44Z', rr) +
      dot(16, 62, 9, rr) +
      dot(96, 56, 9, rr),
  ),
  会: susun(
    'aabbbb',
    [
      ['人', 'orang', 'person'],
      ['云', 'awan', 'cloud'],
    ],
    'Orang berkumpul seperti awan: *bertemu*.',
    'People gather like clouds to *meet*.',
  ),
  長: gambar(
    ['Rambut panjang', 'Rambut berkibar *panjang* ditiup angin.'],
    ['Long hair', '*Long* hair streaming in the wind.'],
    line('M36 12Q70 2 100 14M36 28Q70 20 104 32M36 44Q70 36 100 48', Y, 12) + dot(26, 28, 15, rr),
  ),
  青: susun(
    'aaaabbbb',
    [
      ['', 'tanaman', 'plant'],
      ['月', 'bulan', 'moon'],
    ],
    'Tanaman di bawah sinar bulan kelihatan *biru*.',
    'A plant in the moonlight looks *blue*.',
  ),
  外: susun(
    'aaabb',
    [
      ['夕', 'senja', 'dusk'],
      ['卜', 'meramal', 'fortune'],
    ],
    'Meramal bintang saat senja harus di *luar*.',
    'To read fortunes in the stars at dusk, go *outside*.',
  ),
  友: susun(
    'aabb',
    [
      ['', 'tangan', 'hand'],
      ['又', 'tangan', 'hand'],
    ],
    'Dua tangan saling menggenggam: *teman*.',
    'Two hands holding each other: *friends*.',
  ),
  父: gambar(
    ['Wajah ayah', 'Alis di atas, kumis menyilang di bawah: *ayah*.'],
    ["Dad's face", 'Eyebrows up top, a crossed moustache below: *dad*.'],
    dot(55, 54, 50, rr) + eye(34, 52, 4) + eye(80, 50, 4),
  ),
  母: gambar(
    ['Pelukan ibu', 'Dua titik itu anak yang dipeluk *ibu*.'],
    ["Mum's hug", "The two dots are children held in *mum*'s arms."],
    dot(55, 52, 48, rr) + dot(54, 34, 11, Y) + dot(50, 64, 11, Y),
  ),
  言: susun(
    'aaaabbb',
    [
      ['', 'suara', 'voice'],
      ['口', 'mulut', 'mouth'],
    ],
    'Suara keluar dari mulut: *berkata*.',
    'A voice comes out of the mouth: to *say*.',
  ),
  土: gambar(
    ['Gundukan tanah', 'Gundukan di atas permukaan *tanah*.'],
    ['Mound of soil', 'A mound rising from the *ground*.'],
    fill('M8 90Q30 26 55 24T102 90Z', nn) + ground(90, N),
  ),
  火: gambar(
    ['Api unggun', 'Lidah *api* di tengah, percikan di kiri dan kanan.'],
    ['Campfire', 'A *flame* in the middle with sparks on both sides.'],
    fill('M54 0Q66 26 90 20Q84 46 104 66Q92 106 55 106T8 70Q24 50 20 26Q44 32 54 0Z', yy) +
      fill('M54 40Q76 62 74 84Q70 100 54 100T34 84Q34 62 54 40Z', r),
  ),
}
