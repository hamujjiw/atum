import type { ReactNode } from 'react'

/*
 * Gambar ikon aplikasi, satu berkas supaya gayanya bisa diganti sekaligus. Kanvas 24 x 24, dua lapis satu warna
 * (`currentColor`): bentuk utama terisi penuh dan bagian pendukung lebih tipis warnanya. Sudutnya membulat karena
 * isian diberi garis tepi sewarna. Siluet Atum menyatukan telinga ke bentuk objek, bukan menempelkan paw.
 * Tanda sederhana (centang, silang, panah) tetap berupa garis tebal.
 */
const SOFT = 0.4
const EDGE = 1.4

/** Bentuk terisi; lubang di dalamnya ditulis sebagai sub-jalur (aturan evenodd). */
const fill = (d: string, soft = false, edge = EDGE) => (
  <path
    d={d}
    fill="currentColor"
    fillRule="evenodd"
    strokeWidth={edge}
    opacity={soft ? SOFT : undefined}
  />
)

const siluet = (d: string, soft = false) => fill(d, soft, 1.2)

/** Garis; tebalnya mengikuti `strokeWidth` ikon. */
const line = (d: string, soft = false) => <path d={d} opacity={soft ? SOFT : undefined} />

const EYE =
  'M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12zM12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z'
const NOTE_STEMS = 'M9.2 17.4V6.4l10.4-2v11.2'
const NOTE_HEADS =
  'M6.4 14.8a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM16.8 12.8a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z'

export const flamePath = 'M12 2q0 5 4 8c5 5 1 11-4 11S3 15 7 10q0 3 2 3t3-11zM10 14v4h4v-4l-2 1.5z'

export const glyphs = {
  shop: (
    <>
      {siluet('M5 10h14v11H5zM9 14h6v7H9z', true)}
      {siluet('M3 4l4 3q5-2 10 0l4-3v7H3z')}
      {line('M4 21h16')}
    </>
  ),
  flame: siluet(flamePath),
  wallet: (
    <>
      <path d="M19 7H6a3 3 0 0 1 0-6h12v6M4 5v13a3 3 0 0 0 3 3h13V7" />
      <path d="M20 11h-5v6h5" />
      <circle cx="16.5" cy="14" r=".7" fill="currentColor" stroke="none" />
    </>
  ),
  clock: (
    <>
      {fill('M12 3.4a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2z', true)}
      {line('M12 7.6V12l3 2')}
    </>
  ),
  spinner: (
    <>
      {line('M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', true)}
      {line('M20 12a8 8 0 0 0-8-8')}
    </>
  ),
  seal: fill(
    'M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4zM10.6 17.2l-4.4-4.4 2.2-2.2 2.2 2.2 4.9-5 2.2 2.2z',
  ),
  close: line('M6.5 6.5l11 11M17.5 6.5l-11 11'),
  flag: (
    <>
      {line('M6 21V4.4')}
      {fill('M6.6 5.2h10.6l-2.4 3.7 2.4 3.7H6.6z')}
    </>
  ),
  check: line('M5 12.5l4.5 4.5L19 7'),
  lock: (
    <>
      {line('M8.2 10.4V8.2a3.8 3.8 0 0 1 7.6 0v2.2', true)}
      {fill(
        'M7 10.6h10a2.4 2.4 0 0 1 2.4 2.4v5.4a2.4 2.4 0 0 1-2.4 2.4H7a2.4 2.4 0 0 1-2.4-2.4V13A2.4 2.4 0 0 1 7 10.6zM12 13.8a1.7 1.7 0 0 0-.9 3.1v1.2h1.8v-1.2a1.7 1.7 0 0 0-.9-3.1z',
      )}
    </>
  ),
  volume: (
    <>
      {fill(
        'M3.6 9.6h3L11 5.8c.7-.6 1.7-.1 1.7.8v10.8c0 .9-1 1.4-1.7.8l-4.4-3.8h-3a1 1 0 0 1-1-1v-2.8a1 1 0 0 1 1-1z',
      )}
      {line('M16.2 9.4a3.8 3.8 0 0 1 0 5.2')}
      {line('M19 6.8a7.4 7.4 0 0 1 0 10.4', true)}
    </>
  ),
  chevronLeft: line('M15 5l-7 7 7 7'),
  chevronRight: line('M9 5l7 7-7 7'),
  trophy: (
    <>
      {siluet('M7 3l5 3 5-3v7a5 5 0 0 1-10 0z')}
      {line('M6 5H3v3q0 4 5 4M18 5h3v3q0 4-5 4', true)}
      {line('M12 15v5M8 21h8')}
    </>
  ),
  home: siluet('M5 3l4 3 3-3 3 3 4-3v6l3 3h-3v9H5v-9H2l3-3zM10 15h4v6h-4z'),
  review: (
    <>
      {line('M19.5 12a7.5 7.5 0 1 1-3-6')}
      {siluet('M20 3v6h-6z')}
      {siluet('M8 10l2 1.5L12 10l2 1.5 2-1.5v6H8z', true)}
    </>
  ),
  user: siluet(
    'M4 10V4.5Q4 3.5 5 4l4 3q3-1 6 0l4-3q1-.5 1 .5V10q1 2 1 4c0 5-4 7-9 7S3 19 3 14q0-2 1-4zM7.8 12.5a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM16.2 12.5a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z',
  ),
  settings: (
    <>
      {line('M3 7h18M3 17h18', true)}
      {siluet('M12 3l3 2 3-2v6q-3 3-6 0zM6 13l3 2 3-2v6q-3 3-6 0z')}
    </>
  ),
  info: fill(
    'M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4zM12 5.8a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10.3 12a1.7 1.7 0 0 1 3.4 0v4.2a1.7 1.7 0 0 1-3.4 0z',
  ),
  alert: fill(
    'M12 3.6c.6 0 1.1.3 1.4.8l7.8 13.8c.6 1.1-.2 2.4-1.4 2.4H4.2c-1.2 0-2-1.3-1.4-2.4l7.8-13.8c.3-.5.8-.8 1.4-.8zM10.4 9.6a1.6 1.6 0 0 1 3.2 0v3.4a1.6 1.6 0 0 1-3.2 0zM12 15.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z',
  ),
  turtle: (
    <>
      {fill(
        'M19.8 11.2a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM5.6 16.6h3v1.8a1.5 1.5 0 0 1-3 0zM13.4 16.6h3v1.8a1.5 1.5 0 0 1-3 0z',
        true,
      )}
      {fill('M3.2 16a7.8 7.4 0 0 1 15.6 0z')}
    </>
  ),
  keyboard: (
    <>
      {fill(
        'M5.6 6h12.8a2.8 2.8 0 0 1 2.8 2.8v6.4a2.8 2.8 0 0 1-2.8 2.8H5.6a2.8 2.8 0 0 1-2.8-2.8V8.8A2.8 2.8 0 0 1 5.6 6z',
        true,
      )}
      {line('M7 10h.01M11 10h.01M15 10h.01M8 14h8')}
    </>
  ),
  book: (
    <>
      {siluet('M3 4l4 3q3-1 4 1v13q-4-3-8-1z')}
      {siluet('M21 4l-4 3q-3-1-4 1v13q4-3 8-1z', true)}
    </>
  ),
  crown: fill(
    'M3.6 8.6l4.2 3.6L12 5.6l4.2 6.6 4.2-3.6-1.6 9a1.2 1.2 0 0 1-1.2 1H6.4a1.2 1.2 0 0 1-1.2-1z',
  ),
  headphones: (
    <>
      {line('M5 13V6l4 2q3-1 6 0l4-2v7', true)}
      {siluet('M3 12h5v9H5q-2 0-2-2zM16 12h5v7q0 2-2 2h-3z')}
    </>
  ),
  cards: (
    <>
      {siluet('M3 6l3 2 3-2h4q2 0 2 2v11q0 2-2 2H5q-2 0-2-2z', true)}
      {siluet('M9 3l3 2 3-2h4q2 0 2 2v12H9zM12 10h6v2h-6zM12 14h4v1.5h-4z')}
    </>
  ),
  blocks: (
    <>
      {siluet('M3 3l4 3 4-3v8H3z')}
      {siluet('M13 3l4 3 4-3v8h-8z', true)}
      {siluet('M5 14h14q2 0 2 2v3q0 2-2 2H5q-2 0-2-2v-3q0-2 2-2z')}
    </>
  ),
  chat: siluet(
    'M3 3l4 3q5-2 10 0l4-3v12q0 4-4 4h-6l-4 3v-3q-4 0-4-4zM7 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM17 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  ),
  shuffle: (
    <>
      {line('M3 7.5h3.4c4.4 0 5.8 9 10.2 9H18', true)}
      {line('M3 16.5h3.4c4.4 0 5.8-9 10.2-9H18')}
      {fill('M17.6 4.6l3.2 2.9-3.2 2.9zM17.6 13.6l3.2 2.9-3.2 2.9z')}
    </>
  ),
  heart: fill(
    'M12 19.8s-7.4-4.5-7.4-10A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.4 2.6c0 5.5-7.4 10-7.4 10z',
  ),
  bolt: fill('M13.4 3L5.4 13.2h5.4l-1 7.8 8.8-10.6h-5.6z'),
  star: fill('M12 3.4l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.4l-5.1 2.8 1.1-5.8-4.3-4 5.8-.7z'),
  mail: (
    <>
      {siluet('M3 4l4 3h10l4-3v4l-9 6-9-6z')}
      {siluet('M3 11l9 6 9-6v7q0 3-3 3H6q-3 0-3-3z', true)}
    </>
  ),
  download: (
    <>
      {siluet('M4 15h3v3h10v-3h3v4q0 2-2 2H6q-2 0-2-2z', true)}
      {siluet('M10 3h4v8h3.5L12 16.5 6.5 11H10z')}
    </>
  ),
  eye: (
    <>
      {fill(EYE, true)}
      {fill('M12 9.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z')}
    </>
  ),
  eyeOff: (
    <>
      {fill(EYE, true)}
      {line('M4.5 4.5l15 15')}
    </>
  ),
  music: (
    <>
      {line(NOTE_STEMS, true)}
      {fill(NOTE_HEADS)}
    </>
  ),
  musicOff: (
    <>
      {line(NOTE_STEMS, true)}
      {fill(NOTE_HEADS, true)}
      {line('M4 4l16 16')}
    </>
  ),
  vibrate: (
    <>
      {line('M3.4 9.2v5.6M20.6 9.2v5.6', true)}
      {fill(
        'M9.6 3.2h4.8a2.4 2.4 0 0 1 2.4 2.4v12.8a2.4 2.4 0 0 1-2.4 2.4H9.6a2.4 2.4 0 0 1-2.4-2.4V5.6a2.4 2.4 0 0 1 2.4-2.4zM10.4 16.2a1.2 1.2 0 0 0 0 2.4h3.2a1.2 1.2 0 0 0 0-2.4z',
      )}
    </>
  ),
  bulb: (
    <>
      {siluet('M5 3l4 3q3-1 6 0l4-3v7q0 3-3 6H8q-3-3-3-6zM9 9h2v3H9zM13 9h2v3h-2z')}
      {line('M10 20h4', true)}
    </>
  ),
  logOut: (
    <>
      {fill('M13.6 3.8h4a2.6 2.6 0 0 1 2.6 2.6v11.2a2.6 2.6 0 0 1-2.6 2.6h-4z', true)}
      {line('M3.8 12h10.4M10.6 8l4 4-4 4')}
    </>
  ),
  trash: (
    <>
      {line('M9.4 6.4V5.2a1.4 1.4 0 0 1 1.4-1.4h2.4a1.4 1.4 0 0 1 1.4 1.4v1.2', true)}
      {line('M4.4 6.8h15.2')}
      {fill('M6.4 10h11.2l-.8 8.8a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8z')}
    </>
  ),
  puzzle: fill(
    'M5.4 8.2h3.2a2.4 2.4 0 1 1 4.8 0h3.4v3.4a2.4 2.4 0 1 1 0 4.8v3.4H5.4v-3.4a2.4 2.4 0 1 0 0-4.8z',
  ),
  hanger: (
    <>
      {line('M9 5q0-3 3-3t3 3q0 2-3 3v1')}
      {siluet('M12 9l9 7q1 2-1 2H4q-2 0-1-2zM8 13v3h8v-3l-4 2z')}
    </>
  ),
  train: (
    <>
      {siluet(
        'M4 3l4 3q4-1 8 0l4-3v12q0 4-4 4H8q-4 0-4-4zM7 8v4h10V8zM7 15h3v1.5H7zM14 15h3v1.5h-3z',
      )}
      {line('M8 20l-1 1M16 20l1 1', true)}
    </>
  ),
  ticket: (
    <>
      {fill('M3.2 6.6h10.2v10.8H3.2v-2.8a2.6 2.6 0 0 0 0-5.2z')}
      {fill('M15.6 6.6h5.2v2.8a2.6 2.6 0 0 0 0 5.2v2.8h-5.2z', true)}
    </>
  ),
  map: (
    <>
      {fill('M3.4 6.6l4.8-1.6v12.8L3.4 19.4z')}
      {fill('M9.8 5l4.4 1.6v12.8L9.8 17.8z', true)}
      {fill('M15.8 6.6L20.6 5v12.8l-4.8 1.6z')}
    </>
  ),
  pencil: siluet('M4 20l1-5L16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L9 19zM14 6l4 4-1.5 1.5-4-4z'),
  pattern: (
    <>
      {siluet(
        'M4 10V4.5Q4 3.5 5 4l4 3q3-1 6 0l4-3q1-.5 1 .5V10q1 2 1 4c0 5-4 7-9 7S3 19 3 14q0-2 1-4zM10.7 7.5h2.6v3h-2.6zM7.2 8.3l1.8-.7 1 2.8-1.8.7zM15 7.6l1.8.7-1 2.8-1.8-.7z',
        true,
      )}
      {line('M5 15h3M16 15h3')}
    </>
  ),
  color: siluet('M12 3Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-12zM8 14a4 4 0 0 0 4 4v-2a2 2 0 0 1-2-2z'),
  shape: siluet(
    'M4 10V4.5Q4 3.5 5 4l4 3q3-1 6 0l4-3q1-.5 1 .5V10q1 2 1 4c0 5-4 7-9 7S3 19 3 14q0-2 1-4z',
    true,
  ),
} satisfies Record<string, ReactNode>
