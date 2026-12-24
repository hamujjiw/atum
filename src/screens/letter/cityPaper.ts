/** Gambar perangko (56 x 68) dan pemandangan kaki surat (480 x 180) per kota pengirim. */
export interface CityPaper {
  stamp: string
  scene: string
}

const leaf = (x: number, y: number, scale: number, turn: number, fill: string) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})"><path d="M0-14 3-6 10-11 9-3 16-1 9 3 11 9 3 6 0 12-3 6-11 9-9 3-16-1-9-3-10-11-3-6Z" fill="${fill}" stroke="${fill}" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 8Q1 14-1 19" fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round"/></g>`

const HIROSHIMA: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#fbe3d3"/><circle cx="28" cy="30" r="19" fill="#fff4e6"/>${leaf(28, 29, 1.05, -8, '#d9694a')}<path d="M0 56q7-5 14 0t14 0 14 0 14 0v12H0Z" fill="#8fbfd0"/><path d="M0 61q7-4 14 0t14 0 14 0 14 0v7H0Z" fill="#73a9be"/>`,
  scene: `
<path d="M0 104Q48 66 104 92 150 60 214 88 262 70 312 92 372 58 430 86 458 78 480 86V180H0Z" fill="#dfe9e2"/>
<path d="M0 118Q70 92 132 110 210 92 268 112 350 94 480 112V180H0Z" fill="#cfe0d8"/>
<path d="M0 122H480V180H0Z" fill="#d3e8ee"/>
<g stroke="#f4fbfc" stroke-width="3" stroke-linecap="round"><path d="M30 146h34M96 158h22M206 150h30M262 162h40M392 146h26"/></g>
<g fill="#e9dcc6"><path d="M0 108H480v9H0Z"/><path d="M40 117h12v26H40zM132 117h12v26h-12zM224 117h12v26h-12zM316 117h12v26h-12zM408 117h12v26h-12z"/></g>
<path d="M0 108H480" stroke="#cdbb9d" stroke-width="2.5"/>
<g>
 <path d="M150 52l10-9 10 9" fill="none" stroke="#8b9a94" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
 <rect x="92" y="52" width="136" height="52" rx="11" fill="#fbf3e0"/>
 <path d="M92 82H228V93a11 11 0 0 1-11 11H103a11 11 0 0 1-11-11Z" fill="#6fae93"/>
 <path d="M92 63a11 11 0 0 1 11-11H217a11 11 0 0 1 11 11Z" fill="#6fae93"/>
 <g fill="#bfe0e8"><rect x="99" y="67" width="17" height="13" rx="3.5"/><rect x="121" y="67" width="17" height="13" rx="3.5"/><rect x="182" y="67" width="17" height="13" rx="3.5"/><rect x="204" y="67" width="17" height="13" rx="3.5"/></g>
 <rect x="146" y="67" width="28" height="35" rx="3.5" fill="#d9eef0"/><path d="M160 67v35" stroke="#6fae93" stroke-width="2.4"/>
 <circle cx="104" cy="94" r="3.4" fill="#ffe9a8"/><circle cx="216" cy="94" r="3.4" fill="#ffe9a8"/>
 <g fill="#5d6b68"><circle cx="118" cy="105" r="5"/><circle cx="134" cy="105" r="5"/><circle cx="188" cy="105" r="5"/><circle cx="204" cy="105" r="5"/></g>
</g>
<path d="M0 172Q120 158 236 166 340 150 480 156V180H0Z" fill="#b9d3a4"/>
<path d="M0 177Q150 168 280 173 380 163 480 166V180H0Z" fill="#a8c792"/>
${leaf(286, 62, 0.62, 24, '#e58a63')}${leaf(56, 60, 0.5, -30, '#eba67f')}${leaf(300, 168, 0.5, 60, '#e58a63')}`,
}

const PAPERS: Record<string, CityPaper> = { hiroshima: HIROSHIMA }

export const cityPaper = (place: string): CityPaper => PAPERS[place] ?? HIROSHIMA
