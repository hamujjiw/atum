// Gambar cara ingat tiap huruf kana (viewBox 109). Hurufnya sendiri digambar aplikasi dari goresan asli di
// atasnya. `ghost` memakai huruf kembarannya sebagai bayangan. Tanda *...* menebalkan bunyi hurufnya.
const R = '#f0643f',
  r = '#ffb49e',
  rr = '#ffe8e1',
  Y = '#f8c85a',
  yy = '#fff1cc',
  G = '#4cc47e',
  gg = '#b9e6cb',
  g3 = '#ddf6e7',
  B = '#a9bcf5',
  bb = '#e3eaff',
  C = '#7fd0d6',
  cc = '#d9f2f2',
  K = '#25304a',
  W = '#fff',
  N = '#b98a5a',
  nn = '#ead2b3',
  P = '#d9b8f0'
const eye = (x, y, s = 3.5) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${K}"/>`
const line = (d, c, w = 4) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const fill = (d, c) => `<path d="${d}" fill="${c}"/>`
const dot = (x, y, s, c) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${c}"/>`
const ell = (x, y, a, b, c, t = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${t && ` transform="rotate(${t} ${x} ${y})"`}/>`
export const LETTERS = {
  か: {
    id: ['*KA*rate', 'Kakinya nendang papan sampai lepas.'],
    en: ['*KA*rate', 'A big kick sends the board flying.'],
    art:
      dot(50, 12, 12, Y) +
      fill('M34 30 62 28 68 44 58 60 40 58Z', bb) +
      fill('M74 22 88 18 106 62 92 66Z', nn) +
      line('M70 70l10 4M70 80l8 8', Y) +
      line('M6 101h70', gg, 6),
  },
  き: {
    id: ['*KEY* (kunci)', 'Kunci dengan dua gigi di atas.'],
    en: ['*KEY*', 'A key with two teeth near the top.'],
    art:
      dot(54, 86, 21, Y) +
      dot(54, 86, 9, '#fff9f2') +
      line('M54 66V14', Y, 14) +
      line('M54 28H78M54 44H82', Y, 10),
  },
  け: {
    id: ['*KE*po', 'Ngintip dari balik pintu.'],
    en: ['*KE*pt peeking', 'Someone peeks from behind a door.'],
    art:
      fill('M4 8H34V104H4Z', nn) +
      dot(28, 56, 3, N) +
      dot(75, 13, 12, Y) +
      eye(70, 12, 2.2) +
      eye(79, 12, 2.2) +
      fill('M62 28H88L92 78 58 84Z', rr) +
      line('M36 104h70', gg, 5),
  },
  こ: {
    id: ['*KO*i', 'Dua ikan koi, satu di atas, satu di bawah.'],
    en: ['*KO*i', 'Two koi fish, one above the other.'],
    art:
      ell(54, 54, 53, 53, cc) +
      ell(52, 30, 28, 12, r) +
      fill('M26 30 10 20v20Z', r) +
      ell(56, 80, 30, 13, R) +
      fill('M28 78 10 68v22Z', R) +
      eye(72, 28, 2.6) +
      eye(78, 78, 2.6),
  },
  さ: {
    id: ['*SA*te', 'Tusuk sate di atas piring.'],
    en: ['*SA*tay', 'A satay skewer over a plate.'],
    art:
      ell(54, 90, 44, 14, bb) +
      line('M30 6 86 82', nn, 5) +
      `<g fill="${N}"><rect x="30" y="16" width="24" height="17" rx="7" transform="rotate(52 42 25)"/><rect x="43" y="34" width="24" height="17" rx="7" transform="rotate(52 55 43)"/><rect x="57" y="52" width="24" height="17" rx="7" transform="rotate(52 69 61)"/></g>`,
  },
  し: {
    id: ['*SI*ip, dapet ikan!', 'Bentuknya kayak mata kail.'],
    en: ['*SHE* got a fish!', 'It is shaped like a fishing hook.'],
    art:
      fill('M0 34q9-7 18 0t18 0 18 0 18 0 18 0 19 0V109H0Z', cc) +
      line('M40 0V20', B, 3) +
      ell(84, 66, 17, 11, r, '-60') +
      fill('M88 84 80 100 100 96Z', r) +
      eye(80, 58, 2.6) +
      dot(64, 58, 2.5, W) +
      dot(70, 46, 2, W),
  },
  す: {
    id: ['*SU*ruput mi', 'Mi ditarik sumpit, bawahnya melingkar.'],
    en: ['*SOU*p noodles', 'Chopsticks lift a noodle with a curl.'],
    art:
      fill('M12 74H98C96 94 82 106 55 106S14 94 12 74Z', R) +
      fill('M12 74H98v7H12Z', r) +
      line('M4 26 106 18M4 34 106 29', nn, 4) +
      line('M48 22V72M70 20V72', Y, 4),
  },
  せ: {
    id: ['*SE*lfie', 'Satu tangan megang HP di depan muka.'],
    en: ['*SE*lfie', 'One arm holds a phone up high.'],
    art:
      dot(36, 15, 13, Y) +
      eye(33, 15, 2) +
      eye(41, 15, 2) +
      fill('M22 32H52V92H22Z', bb) +
      `<rect x="58" y="8" width="26" height="40" rx="5" fill="${K}"/><rect x="61" y="12" width="20" height="30" rx="2" fill="${C}"/>` +
      line('M90 8l6-5M92 18h8', Y, 3),
  },
  そ: {
    id: ['*SO*bek, dijahit', 'Benangnya zigzag.'],
    en: ['*SEW* it up', 'The thread goes zigzag.'],
    art:
      fill('M4 6H50L44 104H4Z', bb) +
      fill('M105 6H58L54 104H105Z', rr) +
      line('M96 46 107 30', B, 4) +
      line('M22 56 8 62', B, 3),
  },
  た: {
    id: ['Mirip "ta"', 'Kiri huruf t, kanan huruf a.'],
    en: ['Looks like "ta"', 'A t on the left, an a on the right.'],
    art:
      `<rect x="3" y="6" width="50" height="97" rx="12" fill="${bb}"/><rect x="56" y="38" width="50" height="65" rx="12" fill="${rr}"/>` +
      `<text x="66" y="34" font-size="26" font-weight="800" fill="${r}">a</text><text x="6" y="30" font-size="24" font-weight="800" fill="${B}">t</text>`,
  },
  ち: {
    id: ['*CHI*cken 5 potong', 'Mirip angka 5.'],
    en: ['*CHI*cken, 5 pieces', 'It looks like the number 5.'],
    art:
      fill('M14 52H100L90 106H24Z', rr) +
      line('M34 54 40 104M57 54V104M80 54 74 104', r, 6) +
      `<g fill="${N}"><ellipse cx="30" cy="44" rx="16" ry="12"/><ellipse cx="84" cy="42" rx="16" ry="13"/><ellipse cx="66" cy="26" rx="14" ry="12"/></g>` +
      line('M94 32 102 20', W, 6),
  },
  て: {
    id: ['*T* yang *E*ncok', 'Huruf T, punggungnya bungkuk.'],
    en: ['*T*, *E*xhausted', 'A letter T with a bent back.'],
    art:
      line('M84 34V104', nn, 5) +
      line('M84 34q8-6 14 2', nn, 5) +
      line('M70 30 60 44', B, 3) +
      dot(41, 33, 14, Y) +
      eye(36, 36, 2.4) +
      eye(46, 35, 2.4) +
      fill('M12 8q5 8 0 12-6-4 0-12ZM98 6q5 8 0 12-6-4 0-12Z', C) +
      line('M20 103h84', gg, 6),
  },
  と: {
    id: ['*TO*long, ketusuk!', 'Ada duri nancep di jempol kaki.'],
    en: ['*TOE*, ouch!', 'A thorn is stuck in a big toe.'],
    art:
      fill('M44 48C24 56 14 74 22 90c6 12 24 14 44 14h43V34C88 34 66 40 44 48Z', r) +
      fill('M28 64c-8 8-8 18-3 24 7-3 11-15 3-24Z', rr) +
      fill('M28 6 44 4 46 52Z', G) +
      line('M58 22l8-9M62 32l12-6', R, 3),
  },
  な: {
    id: ['*NA*ri', 'Muter sambil megang pita.'],
    en: ['*NA*na dances', 'She spins with a long ribbon.'],
    art:
      dot(40, 9, 10, Y) +
      fill('M26 34 50 30 56 72 10 78Z', P) +
      line('M80 26C98 18 108 34 98 46S66 46 68 66', r, 5) +
      dot(98, 16, 3, Y) +
      dot(12, 18, 3, Y) +
      line('M4 103h101', gg, 6),
  },
  に: {
    id: ['*NI* itu dua', 'Di kanan ada dua garis.'],
    en: ['*NI* means two', 'Count the two lines on the right.'],
    art:
      ell(72, 30, 30, 17, yy) +
      ell(74, 78, 32, 17, yy) +
      dot(100, 14, 8, R) +
      dot(102, 62, 8, R) +
      `<text x="97" y="18" font-size="11" font-weight="800" fill="#fff">1</text><text x="98.6" y="66" font-size="11" font-weight="800" fill="#fff">2</text>`,
  },
  ぬ: {
    id: ['*NOO*dle', 'Mi melingkar, ujungnya keriting.'],
    en: ['*NOO*dles', 'Tangled noodles with a curly end.'],
    art: ell(55, 66, 52, 40, yy) + ell(55, 66, 42, 31, Y) + line('M18 2 40 90M34 0 52 84', N, 4),
  },
  ね: {
    id: ['*NE*ko, kucing', 'Ekornya melingkar di belakang.'],
    en: ['*NE*ko, a cat', 'Its tail curls up at the back.'],
    art:
      fill('M12 26 16 6 28 16H40L52 6 54 26C56 42 46 50 34 50S10 42 12 26Z', B) +
      eye(26, 29, 2.8) +
      eye(42, 29, 2.8) +
      fill('M20 50C40 28 92 14 96 54c2 26-8 50-34 50H26C18 90 16 70 20 50Z', bb) +
      line('M28 101v4M60 101v4', B, 6),
  },
  は: {
    id: ['H + a', 'Huruf H sama a nempel.'],
    en: ['H + a', 'An H and a small a, side by side.'],
    art: line('M26 12V100M72 12V60M26 46H72', bb, 22) + ell(64, 84, 26, 20, rr),
  },
  ふ: {
    id: ['*FU*ji', 'Gunung Fuji, dari puncak turun ke lereng.'],
    en: ['Mt. *FU*ji', 'Mount Fuji with its wide slopes.'],
    art:
      fill('M40 30H68C76 58 90 82 107 98H2C18 82 32 58 40 30Z', B) +
      fill('M40 30H68l7 20-9-5-7 8-8-8-9 6-7-1Z', W) +
      dot(92, 20, 11, R) +
      line('M2 101h105', gg, 6),
  },
  ほ: {
    id: ['*HO*tel', 'は yang ditambah atap.'],
    en: ['*HO*tel', 'It is は with a roof on top.'],
    art:
      fill('M42 14 72 1 104 14Z', R) +
      fill('M46 14H100V104H46Z', rr) +
      `<g fill="${Y}"><rect x="54" y="26" width="10" height="11"/><rect x="84" y="26" width="10" height="11"/><rect x="54" y="52" width="10" height="11"/><rect x="84" y="52" width="10" height="11"/></g>` +
      fill('M10 40h28V104H10Z', bb),
  },
  ま: {
    id: ['*MA*ma', 'Bawa dua nampan sekaligus.'],
    en: ['*MA*ma', 'She carries two trays at once.'],
    art:
      dot(60, 11, 11, Y) +
      line('M22 36H92M26 55H90', nn, 7) +
      ell(32, 25, 9, 6, R) +
      ell(84, 24, 9, 6, G) +
      ell(33, 44, 8, 5, C) +
      ell(82, 43, 8, 5, r) +
      fill('M48 64H70L96 103H16Z', P),
  },
  み: {
    id: ['do re *MI*', 'Meliuk kayak nada musik.'],
    en: ['do re *MI*', 'It swirls like a music note.'],
    art:
      line('M2 28H107M2 46H107M2 64H107M2 82H107M2 100H107', B, 1.6) +
      ell(20, 82, 16, 12, P, '-20') +
      ell(90, 22, 9, 6.5, K, '-20') +
      line('M98 20V2', K, 3) +
      line('M98 2q8 4 8 12', K, 3),
  },
  む: {
    id: ['*MU*uu', 'Sapi, tanduk sama ekornya kelihatan.'],
    en: ['*MOO*', 'A cow with a horn and a tail.'],
    art:
      fill('M28 44H88c10 0 14 8 14 18v28H24Z', nn) +
      fill('M4 48h30v34c-6 8-24 8-30-2Z', rr) +
      ell(70, 62, 12, 9, N) +
      ell(50, 82, 9, 6, N) +
      eye(12, 56, 2.6) +
      line('M32 90V106M88 90V106', N, 7) +
      line('M100 60q8 4 5 18', N, 4),
  },
  め: {
    id: ['*ME*dali', 'Pitanya nyilang, medalinya bulat.'],
    en: ['*ME*dal', 'Crossed ribbons and a round medal.'],
    art:
      fill('M14 0H36L56 44 40 52Z', R) +
      fill('M74 0H96L64 50 46 44Z', C) +
      dot(56, 68, 37, Y) +
      dot(56, 68, 27, yy),
  },
  も: {
    id: ['*MO*nyet', 'Ekornya ngait di dahan.'],
    en: ['*MO*nkey', 'Its tail hooks around the branches.'],
    art:
      line('M4 36H104M4 60H76', nn, 9) +
      dot(50, 12, 12, N) +
      ell(50, 14, 7, 6, nn) +
      eye(47, 12, 1.8) +
      eye(54, 12, 1.8) +
      dot(38, 10, 4, N) +
      dot(62, 10, 4, N) +
      ell(92, 26, 10, 6, G, '-20') +
      ell(14, 26, 9, 5, G, '20') +
      ell(86, 72, 8, 5, G, '20'),
  },
  や: {
    id: ['*YA*k', 'Tanduknya melengkung ke atas.'],
    en: ['*YA*k', 'A shaggy yak with curved horns.'],
    art:
      fill('M22 48C40 34 88 34 98 56l4 36H86V82H52V104H36L24 72Z', N) +
      line('M58 82V96M72 82V94M92 84V100', N, 6) +
      ell(20, 58, 15, 12, nn) +
      eye(15, 55, 2.6) +
      line('M12 46C2 38 2 26 10 20', nn, 6),
  },
  ゆ: {
    id: ['*YU*mmy, ikan!', 'Ikan bulat, ekornya di kiri.'],
    en: ['*YU*mmy fish', 'A round fish with its tail on the left.'],
    art:
      ell(66, 53, 40, 33, C) +
      fill('M34 52 6 26C10 44 10 62 4 82Z', C) +
      eye(90, 44, 3.4) +
      fill('M58 21q12-14 24 1Z', B) +
      line('M99 60q-6 5-12 3', K, 2.5),
  },
  よ: {
    id: ['*YO*yo', 'Talinya lurus, yoyonya di bawah.'],
    en: ['*YO*yo', 'A straight string with a yo-yo below.'],
    art:
      ell(50, 86, 38, 21, r) +
      ell(50, 86, 22, 12, R) +
      line('M58 14V72', nn, 3) +
      fill('M46 2h24c4 0 6 3 6 6s-3 6-6 6H46Z', Y),
  },
  ら: {
    id: ['*RA*pper', 'Topinya miring, perutnya maju.'],
    en: ['*RA*pper', 'A tilted cap and a big belly.'],
    art:
      dot(46, 28, 16, Y) +
      fill('M28 26C28 8 64 6 64 22l22 2v6L30 30Z', R) +
      fill('M30 52C48 44 92 50 88 78c-2 18-20 26-48 26Z', bb) +
      eye(52, 34, 2.2) +
      line('M96 52 106 40', K, 5) +
      dot(94, 55, 5, K),
  },
  り: {
    id: ['*RI*ver (sungai)', 'Dua aliran jalan berdampingan.'],
    en: ['*RI*ver', 'Two streams flow side by side.'],
    art:
      fill('M22 12C16 40 18 66 24 98H52C46 70 48 40 54 12Z', cc) +
      fill('M58 8C60 40 60 70 46 104H76C92 76 90 40 86 8Z', cc) +
      line('M12 30v10M96 40v12M8 66v10M98 78v10', C, 4),
  },
  る: {
    id: ['*RU*bi', 'Ada permata di ujungnya.'],
    en: ['*RU*by', 'There is a gem at the end.'],
    art:
      dot(56, 56, 53, yy) +
      fill('M34 72H66L78 86 50 108 24 86Z', R) +
      fill('M34 72H66L58 86H42Z', r) +
      line('M10 18l7 7M98 14l-7 7M6 52h9M104 50h-9', Y, 3.5),
  },
  れ: {
    id: ['*RE*laks', 'Duduk santai, lututnya ditekuk.'],
    en: ['*RE*lax', 'Sitting back with knees up.'],
    art:
      dot(36, 10, 10, Y) +
      line('M36 30V80', bb, 26) +
      line('M40 78 74 36V88H98', r, 17) +
      line('M4 103h102', gg, 6) +
      dot(96, 18, 9, Y),
  },
  ろ: {
    id: ['*RO*goh saku, kosong', 'Kayak る, tapi permatanya hilang.'],
    en: ['*RO*bbed!', 'Like る, but the gem is gone.'],
    art:
      dot(56, 56, 53, bb) +
      `<path d="M34 72H66L78 86 50 108 24 86Z" fill="none" stroke="${B}" stroke-width="2.5" stroke-dasharray="5 5"/>` +
      `<text x="82" y="34" font-size="26" font-weight="800" fill="${B}">?</text>`,
  },
  わ: {
    id: ['*WA*duh, kenyang', 'Perutnya bulat habis makan.'],
    en: ['*WA*y too full', 'A round belly after a big meal.'],
    art:
      dot(40, 11, 11, Y) +
      eye(44, 10, 2) +
      fill('M30 26H52C92 24 108 46 98 72c-6 18-22 28-42 32H30Z', r) +
      line('M4 105h102', gg, 5) +
      line('M78 58q6 4 4 10', R, 3),
  },
  を: {
    id: ['*WO*oh, dingin!', 'Kaki nyemplung ke air.'],
    en: ['*WO*ah, cold!', 'A foot dips into the water.'],
    art:
      dot(54, 9, 9, Y) +
      fill('M2 74q9-7 18 0t18 0 18 0 18 0 18 0 15 0V109H2Z', cc) +
      line('M88 60l8-8M96 70l10-3', C, 4) +
      fill('M98 10q7 10 0 15-7-5 0-15Z', C),
  },
  ん: {
    id: ['Mirip huruf n', 'n yang miring.'],
    en: ['Looks like n', 'A letter n leaning over.'],
    art: `<rect x="3" y="3" width="103" height="103" rx="18" fill="${g3}"/><text x="66" y="38" font-size="36" font-weight="800" fill="${gg}" style="fill:#7ccf9d">n</text>`,
  },
  あ: {
    id: ['*A*pel', 'Buahnya bulat, tangkainya di atas.'],
    en: ['*A*pple', 'A round fruit with a stem on top.'],
    art: `<path d="M50 47C22 42 10 62 16 80c6 20 24 24 36 19 12 5 34 2 42-18 8-22-10-42-44-34Z" fill="#ffb49e"/><path d="M56 26C60 12 76 6 90 10c-4 14-18 20-34 16Z" fill="#4cc47e"/><ellipse cx="28" cy="66" rx="4" ry="8" fill="#fff" opacity=".7" transform="rotate(20 28 66)"/>`,
  },
  い: {
    id: ['*I*kan', 'Dua ikan berenang berdampingan.'],
    en: ['*EE*ls', 'Two of them swim side by side.'],
    art: `<g fill="#a9bcf5"><path d="M20 22C2 44 6 70 28 88 44 66 40 40 20 22Z"/><path d="M28 84l-14 16 26 2Z"/></g><g fill="#ffb49e"><path d="M78 24c-14 16-12 36 8 54 16-16 14-38-8-54Z"/><path d="M86 74l-10 16 24-2Z"/></g><circle cx="17" cy="42" r="3.5" fill="#25304a"/><circle cx="88" cy="42" r="3.5" fill="#25304a"/>`,
  },
  う: {
    id: ['*U*dang', 'Badannya melengkung.'],
    en: ['*OO*h, a shrimp', 'Its body is curved.'],
    art: `<path d="M37 46c4-1 12-7 19-7 8 0 13 6 13 18 0 15-8 28-20 37" fill="none" stroke="#ffb49e" stroke-width="27" stroke-linecap="round"/><g stroke="#f0643f" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M26 40C14 34 8 24 8 10M30 35C22 28 18 18 20 8"/><path d="M52 62l-9 8M52 72l-10 6M48 80l-10 5"/></g><path d="M46 104l-26 2 8-9-12-7 24-3Z" fill="#f0643f"/><circle cx="30" cy="51" r="3.5" fill="#25304a"/>`,
  },
  え: {
    id: ['*E*h, tungguin!', 'Orang lagi lari ngejar bus.'],
    en: ['*E*xercise', 'Someone is out for a run.'],
    art: `<circle cx="54" cy="16" r="13" fill="#f8c85a"/><path d="M4 48h14M2 60h18M6 72h12" stroke="#a9bcf5" stroke-width="4" stroke-linecap="round"/><path d="M6 101h98" stroke="#b9e6cb" stroke-width="6" stroke-linecap="round"/>`,
  },
  お: {
    id: ['*O*per bolanya!', 'Bolanya melayang di kanan.'],
    en: ['*O*ver here!', 'The ball flies in on the right.'],
    art: `<path d="M4 101h101" stroke="#b9e6cb" stroke-width="6" stroke-linecap="round"/><circle cx="92" cy="30" r="13" fill="#fff" stroke="#25304a" stroke-width="2.5"/><path d="M92 24l6 4-2 7h-8l-2-7Z" fill="#25304a"/><circle cx="42" cy="10" r="9" fill="#f8c85a"/>`,
  },
  つ: {
    id: ['*TSU*nami', 'Ombak besar yang mau jatuh.'],
    en: ['*TSU*nami', 'A big wave about to fall.'],
    art: `<path d="M8 47C30 34 50 28 66 29c22 1 34 14 32 30-2 15-18 26-44 31H8Z" fill="#d9f2f2"/><path d="M4 92q8-7 16 0t16 0 16 0 16 0 16 0 16 0v14H4Z" fill="#a9bcf5"/><g fill="#fff" stroke="#a9bcf5" stroke-width="1.5"><circle cx="14" cy="38" r="5"/><circle cx="24" cy="33" r="4"/><circle cx="7" cy="46" r="4"/></g><path d="M80 82l3 9 14 0 4-9Z" fill="#f0643f"/><path d="M89 80V64l9 14Z" fill="#fff" stroke="#c9412a" stroke-width="1.5"/>`,
  },
  の: {
    id: ['*NO*! Dilarang', 'Rambu bulat dengan garis miring.'],
    en: ['*NO*!', 'A round sign with a slash.'],
    art: `<circle cx="54" cy="57" r="46" fill="#ffe8e1" stroke="#f0643f" stroke-width="5"/>`,
  },
  ひ: {
    id: ['*HI*hihi', 'Mulut yang lagi ketawa lebar.'],
    en: ['*HEE*hee', 'A mouth with a wide laugh.'],
    art: `<circle cx="54" cy="54" r="53" fill="#fff1cc"/><path d="M33 41C24 58 26 78 40 85c14 5 34-9 34-48C60 47 45 47 33 41Z" fill="#ffb49e"/><g fill="#3d2a00"><path d="M25 13q5-7 10 0" fill="none" stroke="#3d2a00" stroke-width="4" stroke-linecap="round"/><path d="M58 9q5-7 10 0" fill="none" stroke="#3d2a00" stroke-width="4" stroke-linecap="round"/></g>`,
  },
  へ: {
    id: ['*HE*bat!', 'Sampai juga di puncak gunung.'],
    en: ['*HE*y, the top!', 'You made it up the mountain.'],
    art: `<path d="M4 96 15 49c4 2 6 2 9-1l11-10c5-6 8-5 13-1 12 10 30 25 46 39l11 20Z" fill="#ddf6e7"/><path d="M42 33V8" stroke="#8a5a12" stroke-width="3" stroke-linecap="round"/><path d="M42 8l20 6-20 7Z" fill="#f0643f"/><circle cx="88" cy="20" r="9" fill="#f8c85a"/>`,
  },
  く: {
    id: ['*KU*tilang', 'Paruh burungnya lagi kebuka.'],
    en: ['*CU*ckoo', 'The bird has its beak open.'],
    art: `<path d="M62 14C84 2 106 18 106 50s-20 46-42 36L40 48Z" fill="#fff1cc"/><path d="M61 15 40 47l24 40c-6-12-8-24-8-38 0-13 2-24 5-34Z" fill="#f8c85a"/><circle cx="77" cy="37" r="5" fill="#3d2a00"/><circle cx="79" cy="35" r="1.6" fill="#fff"/><path d="M90 9q6-9 12-6-2 7-7 10Z" fill="#f5b72e"/>`,
  },
  ア: {
    id: ['*A*rit', 'Gagang di bawah, bilah di atas.'],
    en: ['*A*xe', 'A handle below, a blade on top.'],
    art:
      line('M54 38C52 62 46 78 34 96', nn, 15) +
      fill('M14 16C40 6 74 4 102 12L98 30 58 50 50 34 16 36Z', B),
  },
  イ: {
    id: ['*I*ni aku!', 'Orang berdiri, tangannya ke samping.'],
    en: ["*I*t's me!", 'A person standing with an arm out.'],
    art:
      dot(76, 14, 13, Y) +
      eye(72, 15, 2) +
      eye(80, 15, 2) +
      fill('M46 40H72L78 78H40Z', bb) +
      line('M50 80V98M66 80V98', B, 8) +
      line('M10 104h90', gg, 6),
  },
  エ: {
    id: ['*E*levator', 'Pintunya kebuka di tengah.'],
    en: ['*E*levator', 'The doors meet in the middle.'],
    art:
      `<rect x="10" y="22" width="90" height="66" rx="4" fill="${B}"/><rect x="17" y="30" width="36" height="50" fill="${bb}"/><rect x="57" y="30" width="36" height="50" fill="${bb}"/>` +
      fill('M46 14 54 4 62 14Z', R) +
      line('M2 98h105', gg, 6),
  },
  オ: {
    id: ['*O*pera', 'Nyanyi sambil buka tangan.'],
    en: ['*O*pera', 'Singing with arms wide open.'],
    art:
      dot(62, 13, 12, Y) +
      eye(58, 11, 2) +
      eye(66, 11, 2) +
      ell(62, 18, 3, 2.6, R) +
      fill('M48 32H76L96 100H22Z', P) +
      line('M94 14V4l8 3M14 24V12l8 3', K, 2.5) +
      dot(91, 15, 3.4, K) +
      dot(11, 25, 3.4, K),
  },
  ウ: {
    ghost: 'う',
    id: ['Kayak う', 'Atapnya sama, ujungnya lebih kaku.'],
    en: ['Like う', 'Same top, with sharper corners.'],
  },
  カ: {
    ghost: 'か',
    id: ['Kayak か', 'Tanpa goresan kecil di kanan.'],
    en: ['Like か', 'Without the small stroke.'],
  },
  キ: {
    ghost: 'き',
    id: ['Kayak き', 'Tanpa lengkungan di bawah.'],
    en: ['Like き', 'Without the curve below.'],
  },
  ク: {
    id: ['*KU*kis', 'Kuenya udah digigit di kiri atas.'],
    en: ['*COO*kie', 'Someone took a bite at the top left.'],
    art:
      fill(
        'M58 14C92 10 108 44 96 74S42 108 22 84C12 70 16 58 22 50c8 4 14-2 14-8 10 2 16-6 14-14 4-2 6-8 8-14Z',
        nn,
      ) +
      dot(76, 34, 5, N) +
      dot(84, 62, 5, N) +
      dot(62, 82, 5, N) +
      dot(38, 72, 5, N) +
      dot(60, 50, 4, N),
  },
  ケ: {
    id: ['Mirip huruf K', 'K buat KE, badannya miring.'],
    en: ['Looks like K', 'A leaning K, just like in KE.'],
    art: `<rect x="3" y="3" width="103" height="103" rx="18" fill="${yy}"/><text x="70" y="100" font-size="42" font-weight="800" fill="${Y}">K</text>`,
  },
  コ: {
    ghost: 'こ',
    id: ['Kayak こ', 'Dua garisnya nyambung di kanan.'],
    en: ['Like こ', 'The two lines join on the right.'],
  },
  サ: {
    id: ['*SA*te dua tusuk', 'Dua tusuk ditaruh di panggangan.'],
    en: ['*SA*tay sticks', 'Two skewers on the grill.'],
    art:
      fill('M2 34H107V54H2Z', R) +
      fill('M2 34H107v6H2Z', r) +
      line('M38 6V88M70 4V104', nn, 4) +
      `<g fill="${N}"><rect x="27" y="14" width="22" height="16" rx="6"/><rect x="27" y="56" width="22" height="16" rx="6"/><rect x="59" y="12" width="22" height="16" rx="6"/><rect x="59" y="58" width="22" height="16" rx="6"/></g>`,
  },
  シ: {
    id: ['*SI*apa senyum?', 'Dua matanya di kiri, senyumnya naik.'],
    en: ['*SHE* smiles', 'Two eyes on the left, a smile going up.'],
    art:
      dot(56, 56, 50, yy) + dot(56, 56, 43, Y) + ell(92, 64, 6, 9, r, '40') + ell(54, 86, 9, 5, r),
  },
  ス: {
    id: ['*SU*perhero', 'Lari sambil jubahnya berkibar.'],
    en: ['*SU*perhero', 'Running with a cape in the wind.'],
    art:
      dot(80, 13, 12, Y) +
      eye(80, 13, 2) +
      eye(87, 13, 2) +
      fill('M74 28C54 24 30 24 6 36c10 8 8 18 4 28 20-6 40-10 56-10Z', R) +
      line('M6 98h98', gg, 6),
  },
  セ: {
    ghost: 'せ',
    id: ['Kayak せ', 'Satu garis tegaknya hilang.'],
    en: ['Like せ', 'With one upright line gone.'],
  },
  ソ: {
    id: ['*SO*da', 'Dua sedotan di satu gelas.'],
    en: ['*SO*da', 'Two straws in one glass.'],
    art:
      fill('M12 40H98L84 106H28Z', cc) +
      fill('M16 54H95L84 106H28Z', r) +
      dot(50, 70, 4, rr) +
      dot(66, 84, 3.5, rr) +
      dot(74, 66, 3, rr) +
      dot(42, 90, 3, rr),
  },
  タ: {
    id: ['*TA*co', 'Isinya kelihatan di tengah.'],
    en: ['*TA*co', 'You can see the filling inside.'],
    art:
      fill('M52 8C96 4 112 44 94 76 80 100 40 106 14 96 6 60 22 16 52 8Z', Y) +
      line('M24 84C28 50 50 28 84 26', G, 9) +
      dot(44, 52, 6, R) +
      dot(66, 36, 6, R) +
      dot(32, 74, 5, R),
  },
  チ: {
    id: ['*CHEE*rleader', 'Loncat sambil angkat pompom.'],
    en: ['*CHEE*rleader', 'Jumping with pom-poms up.'],
    art:
      `<g fill="${R}"><circle cx="14" cy="50" r="12"/><circle cx="98" cy="47" r="12"/></g><g fill="${r}"><circle cx="14" cy="50" r="6"/><circle cx="98" cy="47" r="6"/></g>` +
      dot(56, 20, 14, Y) +
      fill('M42 40H70L80 82H34Z', P) +
      line('M8 104h92', gg, 6),
  },
  ツ: {
    id: ['*TSU*nami', 'Dua cipratan, lalu ombaknya turun.'],
    en: ['*TSU*nami', 'Two splashes, then the wave comes down.'],
    art:
      fill('M107 14C96 50 74 80 26 98L4 107H107Z', B) +
      fill('M22 20q12 14 4 26-12-6-4-26ZM48 12q12 14 5 27-13-6-5-27Z', cc) +
      fill('M107 60C92 82 74 96 50 107H107Z', bb),
  },
  テ: {
    id: ['*TE*lepon', 'Tiang telepon dengan dua kabel.'],
    en: ['*TE*lephone pole', 'A pole with two wires.'],
    art:
      line('M56 6V104', nn, 11) +
      line('M0 30Q24 40 56 21T109 28M0 52Q24 62 56 42T109 50', K, 2) +
      line('M10 104h90', gg, 6) +
      ell(20, 22, 8, 5, B) +
      fill('M26 20l8-2-6 6Z', Y),
  },
  ト: {
    id: ['*TO*tem', 'Tiang tinggi, sayapnya di kanan.'],
    en: ['*TO*tem pole', 'A tall pole with a wing on the right.'],
    art:
      `<rect x="28" y="6" width="36" height="98" rx="5" fill="${nn}"/><rect x="28" y="38" width="36" height="32" fill="${r}"/>` +
      eye(38, 22, 2.8) +
      eye(55, 22, 2.8) +
      eye(38, 52, 2.8) +
      eye(55, 52, 2.8) +
      fill('M64 36 104 50 98 72 64 60Z', C) +
      line('M10 105h88', gg, 6),
  },
  ナ: {
    ghost: 'な',
    id: ['Awalnya な', 'Cuma tanda silang di kiri atas.'],
    en: ['Starts like な', 'Just the cross at the top left.'],
  },
  ニ: {
    ghost: 'に',
    id: ['Dua garis に', 'NI itu dua, garisnya juga dua.'],
    en: ['*NI* means two', 'Two lines, just like in に.'],
  },
  ヌ: {
    id: ['*NOO*dle', 'Mi dijepit sumpit yang nyilang.'],
    en: ['*NOO*dles', 'Crossed chopsticks grab the noodles.'],
    art:
      line('M96 4 20 92M24 22 98 94', nn, 6) +
      line(
        'M44 60c-10 12-6 28-10 44M56 54c-6 16-2 34-4 50M66 56c0 18 4 32 2 48M76 66c4 12 4 26 6 38',
        Y,
        4,
      ),
  },
  ネ: {
    id: ['*NE*nek', 'Jalan pelan pakai tongkat.'],
    en: ['*NE*d, 80', 'An old man walking with a cane.'],
    art:
      dot(58, 16, 14, '#d8dce6') +
      dot(56, 20, 10, Y) +
      eye(52, 20, 1.8) +
      eye(60, 20, 1.8) +
      fill('M42 34H72L82 92H34Z', P) +
      line('M92 72V104M92 72q8-6 12 2', N, 4) +
      line('M6 105h100', gg, 5),
  },
  ノ: {
    id: ['*NO*!', 'Garis miring di rambu dilarang.'],
    en: ['*NO*!', 'The slash on a no entry sign.'],
    art: `<circle cx="52" cy="56" r="45" fill="${rr}" stroke="${R}" stroke-width="7"/>`,
  },
  ハ: {
    id: ['*HA*haha', 'Kumisnya ikut gerak pas ketawa.'],
    en: ['*HA*haha', 'His mustache moves as he laughs.'],
    art:
      dot(54, 52, 50, yy) +
      dot(54, 52, 44, Y) +
      eye(38, 26, 3.6) +
      eye(70, 26, 3.6) +
      fill('M36 72H74C72 90 38 90 36 72Z', R) +
      ell(54, 42, 7, 5, r),
  },
  ヒ: {
    id: ['*HI*hihi', 'Ngakak di kursi.'],
    en: ['*HEE*hee', 'Laughing out loud on a seat.'],
    art:
      fill('M20 14H42V76H88V104H20Z', bb) +
      dot(66, 24, 14, Y) +
      line('M59 22l4 2M69 22l4 2', K, 2.2) +
      fill('M59 28H73C72 36 60 36 59 28Z', R) +
      fill('M48 42H82V74H48Z', r),
  },
  フ: {
    id: ['*FU*ji', 'Puncaknya datar, lalu turun ke lereng.'],
    en: ['Mt. *FU*ji', 'A flat top, then a long slope.'],
    art:
      fill('M22 30H80C78 56 62 84 26 104H2C10 74 18 52 22 30Z', B) +
      fill('M22 30H80c0 8-4 14-6 18l-10-6-10 8-10-8-10 8-12-8Z', W) +
      dot(94, 16, 9, R) +
      line('M2 104h105', gg, 6),
  },
  ヘ: {
    ghost: 'へ',
    id: ['Sama kayak へ', 'Hampir nggak ada bedanya.'],
    en: ['Same as へ', 'The two look almost identical.'],
  },
  ホ: {
    id: ['*HO*re!', 'Loncat, tangan sama kaki kebuka.'],
    en: ['*HO*oray!', 'A jump with arms and legs out.'],
    art:
      dot(55, 15, 13, Y) +
      eye(50, 14, 2) +
      eye(60, 14, 2) +
      fill('M40 32H70V70H40Z', C) +
      fill('M40 66H70L98 90 88 100 55 78 22 100 12 90Z', B) +
      line('M8 24l6 6M102 22l-6 7M4 44h7M106 42h-7', Y, 3.5),
  },
  マ: {
    id: ['*MA*tcha', 'Mangkuk matcha dan pengaduknya.'],
    en: ['*MA*tcha', 'A matcha bowl with its whisk.'],
    art:
      fill('M10 32H98C96 62 80 82 54 82S12 62 10 32Z', g3) +
      ell(54, 32, 44, 11, G) +
      fill('M36 82H72V92H36Z', gg) +
      line('M78 6 66 34M86 8 72 36', nn, 4),
  },
  ミ: {
    id: ['do re *MI*', 'Nada ketiga, garisnya tiga.'],
    en: ['do re *MI*', 'The third note has three lines.'],
    art:
      line('M2 24H107M2 52H107M2 80H107', B, 1.6) +
      ell(20, 92, 9, 6.5, K, '-20') +
      line('M28 90V64', K, 3) +
      ell(88, 30, 9, 6.5, K, '-20') +
      line('M96 28V4', K, 3) +
      line('M96 4q8 4 8 12', K, 3),
  },
  ム: {
    id: ['*MU*uu', 'Moncong sapi, telinganya di kanan.'],
    en: ['*MOO*', 'A cow snout with an ear on the right.'],
    art:
      fill('M50 16 84 36 98 84C70 104 30 104 14 84Z', nn) +
      ell(46, 84, 30, 16, rr) +
      eye(56, 48, 3.6) +
      eye(34, 82, 2.6) +
      eye(52, 82, 2.6) +
      ell(96, 52, 9, 15, N, '-30') +
      line('M56 16C50 8 52 2 58 0', Y, 5),
  },
  メ: {
    id: ['*ME*dali', 'Cuma pitanya yang nyilang.'],
    en: ['*ME*dal', 'Just the crossed ribbons.'],
    art:
      line('M80 4 22 104', C, 20) +
      line('M26 16 92 96', R, 20) +
      dot(60, 53, 17, Y) +
      dot(60, 53, 11, yy),
  },
  モ: {
    ghost: 'も',
    id: ['Kayak も', 'Bagian atasnya nggak nembus.'],
    en: ['Like も', 'But it does not poke out on top.'],
  },
  ヤ: {
    ghost: 'や',
    id: ['Kayak や', 'Tanpa goresan kecil di atas.'],
    en: ['Like や', 'Without the small stroke on top.'],
  },
  ユ: {
    id: ['*YU*k nyelam!', 'Kapal selam di dalam laut.'],
    en: ['*U*-boat', 'A submarine under the sea.'],
    art:
      fill('M0 22q9-7 18 0t18 0 18 0 18 0 18 0 19 0V109H0Z', cc) +
      fill('M36 34H78V60H36Z', Y) +
      ell(54, 76, 50, 20, Y) +
      dot(34, 72, 6, C) +
      dot(54, 66, 5, C) +
      line('M46 34V14H34', Y, 6),
  },
  ヨ: {
    id: ['*YO*ghurt', 'Berjejer di rak tiga tingkat.'],
    en: ['*YO*gurt', 'Lined up on a shelf with three levels.'],
    art:
      line('M20 34H92M20 58H92M14 84H94M94 26V96', nn, 12) +
      `<g><path d="M32 12h16l-3 16H35Z" fill="${r}"/><path d="M58 11h16l-3 16H61Z" fill="${C}"/><path d="M32 37h16l-3 13H35Z" fill="${P}"/><path d="M56 36h16l-3 13H59Z" fill="${r}"/><path d="M32 62h16l-3 13H35Z" fill="${C}"/><path d="M56 61h16l-3 13H59Z" fill="${P}"/></g>`,
  },
  ラ: {
    id: ['*RA*men', 'Sumpitnya di atas mangkuk.'],
    en: ['*RA*men', 'Chopsticks rest on top of the bowl.'],
    art:
      fill('M10 40H100C98 70 82 92 55 92S12 70 10 40Z', R) +
      fill('M10 40H100v8H11Z', r) +
      line('M26 20 100 12M28 28 100 21', nn, 4) +
      fill('M36 92H74V100H36Z', R) +
      line('M12 24q-5-6 0-12M22 18q-5-6 0-12', B, 3),
  },
  リ: {
    ghost: 'り',
    id: ['Kayak り', 'Bentuknya hampir sama persis.'],
    en: ['Like り', 'The shape is almost the same.'],
  },
  ル: {
    id: ['*RU*te', 'Jalannya cabang dua.'],
    en: ['*ROU*te', 'The road splits in two.'],
    art:
      `<rect x="2" y="2" width="105" height="105" rx="14" fill="${g3}"/>` +
      line('M36 0C40 40 34 70 10 104M62 0V84L107 42', W, 22) +
      dot(84, 24, 10, G) +
      dot(80, 92, 8, G) +
      dot(16, 24, 8, G),
  },
  レ: {
    id: ['*RE*laks', 'Nyender di kursi santai.'],
    en: ['*RE*lax', 'Leaning back in a lounge chair.'],
    art:
      line('M34 16V88L98 46', r, 20) +
      dot(54, 20, 12, Y) +
      line('M50 22l4 1', K, 2.2) +
      line('M6 104h100', gg, 6) +
      dot(94, 16, 9, Y),
  },
  ロ: {
    id: ['*RO*bot', 'Kepalanya kotak.'],
    en: ['*RO*bot', 'Its head is a square.'],
    art:
      `<rect x="16" y="24" width="78" height="64" rx="10" fill="${bb}"/>` +
      line('M54 24V10', B, 4) +
      dot(54, 8, 6, R) +
      dot(42, 50, 7, K) +
      dot(68, 50, 7, K) +
      dot(44, 48, 2.2, W) +
      dot(70, 48, 2.2, W) +
      line('M44 67h22', B, 4) +
      line('M8 48v18M102 48v18', B, 6),
  },
  ワ: {
    id: ['*WA*dah minum', 'Gelas tinggi buat minum.'],
    en: ['*WA*ter glass', 'A tall glass for a drink.'],
    art:
      fill('M18 16H96C94 60 76 84 46 100H36C24 76 20 46 18 16Z', cc) +
      fill('M21 40H92C86 66 70 86 46 100H36C28 82 23 62 21 40Z', C) +
      dot(48, 56, 4, W) +
      dot(62, 70, 3, W) +
      dot(66, 50, 2.5, W),
  },
  ヲ: {
    ghost: 'フ',
    id: ['フ tambah satu', 'Ada satu garis lagi di tengah.'],
    en: ['フ plus one', 'One more line in the middle.'],
  },
  ン: {
    id: ['*N*aik dari bawah', 'Goresannya ke atas, beda sama ソ.'],
    en: ['*N*ow going up', 'The stroke goes up, unlike ソ.'],
    art:
      `<rect x="3" y="3" width="103" height="103" rx="18" fill="${g3}"/>` +
      line('M32 96C62 88 86 68 98 34M82 40 99 30 105 50', G, 9),
  },
}
