// Warna dan bentuk dasar untuk gambar cara ingat (viewBox 109).
export const R = '#f0643f',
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
export const eye = (x, y, s = 3.5) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${K}"/>`
export const line = (d, c, w = 4) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const fill = (d, c) => `<path d="${d}" fill="${c}"/>`
export const dot = (x, y, s, c) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${c}"/>`
export const ell = (x, y, a, b, c, t = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${t && ` transform="rotate(${t} ${x} ${y})"`}/>`
