# Perbaikan bacaan (B2)

Langkah B2, 13 November 2026. Pemilik melaporkan bacaan yang bolong di atas kalimat Jepang:
「はい、うみへ行きました。」 hanya memberi "i" di atas 行 tanpa bacaan untuk きました, 「いいえ、何も食べませんでした。」
hanya "nani" dan "ta", dan romaji kalimat soal terjemahan berjarak tidak rata.

## Akar masalah

Pemotongan kalimat (`tokenize` di `src/domain/hints.ts`) sudah benar: 行きました, 何も, dan 食べませんでした dikenali
sebagai satu kata beserta bacaannya. Lubangnya ada di tampilan (`HintText`) dan sedikit di kamus.

1. **Romaji ditaruh per bagian kanji.** Di kalimat yang memakai romaji, kata berkanji dirender lewat furigana:
   bacaan hanya di atas kanjinya (行 → i, 食 → ta), dan okurigana serta konjugasinya (きました, べませんでした)
   tampil tanpa bacaan.
2. **Romaji kata kana ditaruh per suku kata** (ha i, u mi, ko u e n), jadi satu kata terpecah dan jaraknya tidak
   rata.
3. **Bacaan disembunyikan per kata.** Mode Otomatis menyembunyikan romaji kata yang semua hurufnya sudah dikuasai
   (も di 何も) dan furigana kata berkanji yang sudah dikuasai, sementara kata lain di kalimat yang sama tetap
   berbacaan.
4. **Bentuk kana kata yang kini ditulis kanji tidak ada di kamus tampilan.** Unit awal menulis げつようび, いま,
   なんじ, まいにち, がっこう dalam kana, tapi butirnya kini berbentuk 月曜日, 今, 何時, dan seterusnya, jadi kana
   itu terpotong jadi potongan acak (げつ・よう・び, ご・ぜん) tanpa arti ketuk.
5. **Ubin cadangan ながら** di bank kata tidak punya entri kamus.
6. **Furigana surat 8,5 px**, di bawah batas 13 px.

## Audit

`scripts/reading-audit.mjs` memotong setiap teks Jepang yang tampil dengan bacaan (soal, pilihan, ubin, bagian
kosong, contoh kartu, obrolan, cerita, penempatan, ujian, dan surat beserta kata baru suratnya) dengan kamus yang
sama dengan `displayGlossary`, lalu melaporkan potongan yang bukan tanda baca dan tidak punya bacaan (kanji tanpa
kana, atau huruf yang tidak dikenali sebagai kata). `npm run check:content` kini gagal kalau ada potongan seperti
itu. Skrip mengimpor `hints.ts` langsung, jadi butuh Node 22.18 ke atas (penghapusan tipe bawaan).

| | Potongan tanpa bacaan | Bentuk |
| --- | --- | --- |
| Sebelum (kamus) | 644 | 14 (うび, じ, いま, ち, まい, げつ, ぜん, すい, ど, きん, っこう, ら, く, 、すい) |
| Sesudah | 0 | 0 |

Selain itu, sebelum perbaikan setiap kata berkanji dengan okurigana di kalimat beromaji punya lubang tampilan
(poin 1), dan setiap kata yang hurufnya sudah dikuasai bisa bolong di mode Otomatis (poin 3). Keduanya diperbaiki
di tampilan, jadi tidak dihitung per potongan.

## Perbaikan

- **`HintText`**: romaji satu `<ruby>` per kata utuh, rata tengah (`ruby-align: center`), dari `romaji` kamus atau
  bacaan kana kata itu: 行きました → ikimashita, 何も → nanimo, こうえん → kōen, partikel は → wa, へ → e, を → o.
  Bantuan berlaku per kalimat: begitu satu kata perlu romaji, semua kata diberi romaji; begitu satu kata berkanji
  perlu furigana, semua kata berkanji diberi furigana. Mode furigana tetap furigana di atas kanji saja, seperti
  buku (okurigana kana tidak perlu bacaan). Selama bacaan tampil, spasi di teks diganti jarak kata yang seragam,
  dan tanda baca dipisah dari kata tanpa bacaan. Soal cara baca kanji tetap tanpa bacaan kanji.
- **Kamus tampilan** (`contentService`): bentuk kana butir yang kini ditulis kanji ikut dikenali (dua huruf ke
  atas, tidak menimpa entri lain). Ini juga memulihkan arti ketuk kata-kata itu.
- **Generator**: `gloss('ながら', ...)` di `kota2/k2.py`; konten dibangun ulang. Teks Jepang tidak berubah, jadi
  `npm run voice` tidak perlu dijalankan (165 teks tanpa klip yang dilaporkan `check:content` sudah ada sebelum
  langkah ini).
- **Surat**: furigana 11 px, diletakkan absolut di atas kanji supaya baris kertas tetap 34 px; didaftarkan sebagai
  satu-satunya pengecualian batas 13 px (Keputusan bagian 6, aturan 6 di `CLAUDE.md`).

## Tangkapan layar

Galeri komponen (`/_komponen`, bagian "Bacaan kalimat") memuat keempat contoh dalam mode romaji dan furigana.
Berkas di `docs/arsip/img/bacaan/`: `sebelum-*` dan `sesudah-*` untuk `romaji` dan `furigana`, lebar 390 dan 1280,
serta `sesudah-surat-390.png`.
