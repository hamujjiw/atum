# Perbaikan: Suara Kata Satu Suku Kata di Pelajaran

Status: **selesai** (P1, commit `a0b1be6`). Hasil audit 12 November 2026. Laporan pemilik proyek: di Belajar, kata seperti か, を, は, の tidak berbunyi saat diketuk.

## 1. Penyebab

Ini bukan kerusakan acak, tetapi aturan yang sengaja dibuat lalu terlalu luas.

`isSilent` di `src/domain/voice.ts` membuat **semua teks satu suku kata** (`isOneMora`) dan kanji tunggal tanpa bacaan selalu diam. Alasannya dulu: mesin suara membaca partikel は sebagai "ha" dan へ sebagai "he", bukan "wa" dan "e". `audioService.play` (`src/services/local/audioService.ts`, sekitar baris 248) langsung berhenti kalau `isSilent(kanaOf(text))`:

```ts
if (letter ? !hasClip(original, false, 'kana') : isSilent(kanaOf(original))) return
```

Akibatnya di pelajaran:

| Tempat | Berkas | Yang diam |
| --- | --- | --- |
| Ubin susun kalimat (L06) | `OrderExercise.tsx` baris 186, `audioService.play(token)` | Semua ubin partikel: は, が, を, に, で, へ, と, も, の, か, ね, よ, や |
| Pilihan jawaban | `ChoiceExercise.tsx` `choose()` | Pilihan satu suku kata yang bukan huruf tabel |
| Pasangkan | `MatchExercise.tsx` baris 61 dan 65 | Kata satu suku kata di sisi kiri |
| Kartu kenalan dan kotak petunjuk | `TeachCard.tsx`, `HintBox.tsx` | Kata satu suku kata, misalnya angka に (2) dan ご (5) di Fukuoka Unit 4, dan じ |

Yang paling merugikan: **angka dan partikel tidak pernah terdengar sendiri**, padahal pengguna sedang belajar bunyinya.

### Masalah kedua (ditemukan saat audit)

Di `ChoiceExercise.tsx` `choose()`, pilihan yang ada di tabel huruf (`kanaTexts.has(choice)`) diputar lewat klip huruf (`speaker: 'kana'`). Pilihan di soal pilih partikel (L09 "Pilih partikel yang pas") seperti は dan へ termasuk tabel huruf, jadi terdengar **"ha" dan "he"**, salah sebagai partikel.

## 2. Solusi

Klip huruf (pembicara `kana`, suara Nanami, 208 huruf di paket 300) **sudah ada** untuk semua huruf yang dibutuhkan, termasuk わ, え, お. Jadi tidak perlu merekam ulang: kata satu suku kata diputar lewat klip hurufnya, dengan bunyi partikel yang benar.

### 2.1 Aturan bunyi

Fungsi murni baru di `src/domain/voice.ts`:

```ts
/** Bunyi partikel yang berbeda dari hurufnya. */
const PARTICLE_SOUND: Record<string, string> = { は: 'わ', へ: 'え', を: 'お' }

/**
 * Huruf yang klipnya diputar untuk teks satu suku kata. `particle` true kalau teks itu dipakai sebagai partikel
 * (di kalimat, ubin, atau soal pilih partikel), sehingga は berbunyi わ.
 */
export function moraLetter(reading: string, particle: boolean): string {
  const clean = reading.replace(/[。、？！?!\s]/g, '')
  return particle ? (PARTICLE_SOUND[clean] ?? clean) : clean
}
```

Kapan dianggap partikel: teks satu suku kata yang di `content/glossary.json` romajinya berbeda dari bacaan hurufnya (`は` → `wa`, `へ` → `e`, `を` → `o`), atau yang tampil sebagai ubin dan pilihan di soal kalimat. Cara paling sederhana: **di pelajaran, は, へ, dan を selalu dianggap partikel**, karena kurikulum tidak punya kata satu suku kata lain berbunyi ha, he, atau wo. Di tab Huruf (pembicara `kana`), huruf tetap dibaca sebagai huruf.

### 2.2 Perubahan `audioService.play`

Ganti baris yang langsung `return`:

```ts
const reading = kanaOf(original)
if (!letter && isOneMora(reading)) {
  // Kata satu suku kata diputar lewat klip hurufnya, dengan bunyi partikel (は → わ).
  const sound = moraLetter(reading, true)
  if (hasClip(sound, false, 'kana')) playClip(sound, false, 'kana')
  return
}
if (letter ? !hasClip(original, false, 'kana') : isSilent(reading)) return
```

- `playClip` adalah bagian Web Audio yang sudah ada di fungsi `play` (dari `const token = playToken` sampai `currentSource = source`), dipisah jadi fungsi supaya bisa dipakai dua jalur.
- Versi pelan (`slow: true`) untuk kata satu suku kata memakai klip biasa, karena klip huruf tidak punya versi pelan.
- Klip huruf **tidak pernah jatuh ke suara perangkat**, juga kalau pengguna memilih suara Perangkat (sama dengan aturan klip huruf sekarang).
- Kanji tunggal tanpa bacaan (`LONE_KANJI`) tetap diam.

### 2.3 Perbaikan pilihan partikel

Di `ChoiceExercise.tsx` `choose()`, soal pilih partikel tidak lagi memakai klip huruf mentah. Ubah urutan pengecekannya:

```ts
if (isJapanese(choice)) {
  if (particleDrill) audioService.play(choice)               // lewat moraLetter: は → わ
  else if (kanaTexts.has(choice)) audioService.play(choice, { speaker: 'kana' })
  else if (speaksChoices || question.type === 'L01') audioService.play(choice)
}
```

`particleDrill` = `question.type === 'L09' && choices.every((c) => isOneMora(c))`. Konten tidak punya field penanda soal partikel (hanya `instruction` "Pilih partikel yang pas", dan teks itu diterjemahkan di mode Inggris), jadi penandanya diambil dari bentuk pilihannya: semua pilihan satu suku kata.

### 2.4 Yang tidak berubah

- `hasVoice` tetap mengembalikan `false` untuk teks satu suku kata, supaya penyusun sesi tetap **tidak membuat soal dengar (L02) satu suku kata** (suaranya terlalu pendek dan ambigu). `check:content` tetap menolak soal seperti itu.
- `scripts/voice/texts.mjs` tetap tidak merekam teks satu suku kata (klip huruf yang dipakai).
- Partikel di dalam kalimat tetap terdengar dari rekaman kalimatnya.

## 3. Berkas yang diubah

| Berkas | Perubahan |
| --- | --- |
| `src/domain/voice.ts` | `PARTICLE_SOUND`, `moraLetter`; perbarui komentar `isSilent` (sekarang hanya untuk `hasVoice` dan pembuat klip) |
| `src/services/local/audioService.ts` | Jalur satu suku kata (Bagian 2.2), `playClip` dipisah |
| `src/components/exercises/ChoiceExercise.tsx` | Pilihan partikel (Bagian 2.3) |
| `tests/e2e/domain.spec.ts` | Tes `moraLetter`: は → わ, へ → え, を → お, か → か, に → に; tanpa partikel は → は |
| `CLAUDE.md` | Kalimat "Kata satu suku kata di pelajaran (partikel, に, ご, じ) tetap tanpa suara karena は dan へ akan terbaca 'ha' dan 'he'" diganti: "Kata satu suku kata di pelajaran diputar lewat klip hurufnya, dengan bunyi partikel (は → わ, へ → え, を → お; `moraLetter` di `src/domain/voice.ts`); soal dengar satu suku kata tetap tidak dibuat." |

`OrderExercise`, `MatchExercise`, `TeachCard`, dan `HintBox` tidak perlu diubah: semuanya memanggil `audioService.play`, jadi ikut benar.

## 4. Cara memeriksa

1. `npm run dev`, preset demo "Pelajar aktif", buka pelajaran dengan susun kalimat. Ketuk ubin は: terdengar "wa". Ubin を: "o". Ubin か dan の: "ka" dan "no".
2. Fukuoka Unit 4 (angka): kartu dan pilihan に dan ご terdengar.
3. Soal "Pilih partikel yang pas" (Hiroshima Unit 4, 6, atau 7): pilihan へ terdengar "e", で terdengar "de".
4. Tab Huruf: petak は tetap terdengar "ha".
5. Pengaturan > Jenis suara > Perangkat: ubin partikel tetap terdengar (klip huruf).
6. `npm run typecheck`, `lint`, `format:check`, `check:content`, `build`, lalu `npx playwright test tests/e2e/domain.spec.ts --trace off` saja (tidak perlu seluruh e2e).
