/** Gambar perangko (56 x 68) dan pemandangan kaki surat (480 x 180) per kota pengirim. */
export interface CityPaper {
  stamp: string
  scene: string
}

const leaf = (x: number, y: number, scale: number, turn: number, fill: string) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})"><path d="M0-14 3-6 10-11 9-3 16-1 9 3 11 9 3 6 0 12-3 6-11 9-9 3-16-1-9-3-10-11-3-6Z" fill="${fill}" stroke="${fill}" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 8Q1 14-1 19" fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round"/></g>`

const hills = (back: string, front: string) =>
  `<path d="M0 104Q48 66 104 92 150 60 214 88 262 70 312 92 372 58 430 86 458 78 480 86V180H0Z" fill="${back}"/><path d="M0 118Q70 92 132 110 210 92 268 112 350 94 480 112V180H0Z" fill="${front}"/>`

const GRASS =
  '<path d="M0 172Q120 158 236 166 340 150 480 156V180H0Z" fill="#b9d3a4"/><path d="M0 177Q150 168 280 173 380 163 480 166V180H0Z" fill="#a8c792"/>'

const WATER = `<path d="M0 122H480V180H0Z" fill="#d3e8ee"/><g stroke="#f4fbfc" stroke-width="3" stroke-linecap="round"><path d="M30 146h34M96 158h22M206 150h30M262 162h40M392 146h26"/></g>`

const blossom = (x: number, y: number, scale: number, fill: string, core: string) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${[0, 72, 144, 216, 288]
    .map(
      (turn) =>
        `<ellipse cx="0" cy="-8.5" rx="6.2" ry="8" fill="${fill}" transform="rotate(${turn})"/>`,
    )
    .join('')}<circle r="4" fill="${core}"/></g>`

const bush = (x: number, y: number, scale: number, fill = '#a9c79a') =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="-3" y="-8" width="6" height="16" rx="2" fill="#b59a7c"/><path d="M-20-10a14 14 0 0 1 8-22 15 15 0 0 1 26 2A13 13 0 0 1 18-8Z" fill="${fill}"/></g>`

const windows = (points: [number, number][], w: number, h: number, fill: string) =>
  points
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}"/>`)
    .join('')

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

const FUKUOKA: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#fbe9c8"/><circle cx="28" cy="31" r="20" fill="#fff6e2"/><g fill="none" stroke="#c9b79c" stroke-width="2.2" stroke-linecap="round"><path d="M21 14q-3 3 0 6t0 5M29 12q-3 3 0 6t0 6"/></g><path d="M9 32H47Q46 51 34 53H22Q10 51 9 32Z" fill="#d9694a"/><ellipse cx="28" cy="32" rx="19" ry="5.5" fill="#f3d79a"/><circle cx="21" cy="31.5" r="4" fill="#fffaf0"/><circle cx="21" cy="31.5" r="1.9" fill="#f0b04c"/><path d="M29 30q5-3 10 1" stroke="#7fae72" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M14 41q4-4 8 0t8 0 8 0 5 0" fill="none" stroke="#fbe3d3" stroke-width="1.8"/>`,
  scene: `${hills('#e2eadf', '#d3e0d0')}${WATER}
<path d="M0 134H480V180H0Z" fill="#eadfca"/><path d="M0 134H480" stroke="#d3c2a4" stroke-width="2.5"/>
${bush(52, 130, 1.05)}${bush(284, 130, 0.85, '#b7d0a6')}
<g>
 <path d="M104 96h8v46h-8zM232 96h8v46h-8z" fill="#b98f66"/>
 <path d="M96 74Q172 56 248 74L256 94H88Z" fill="#d9694a"/><path d="M88 94H256" stroke="#b9533a" stroke-width="3" stroke-linecap="round"/>
 <g fill="#fff6e2"><path d="M112 95h26v18q-13 4-26 0zM142 95h26v18q-13 4-26 0zM172 95h26v18q-13 4-26 0zM202 95h26v18q-13 4-26 0z"/></g>
 <g fill="#d9694a"><circle cx="125" cy="104" r="4"/><circle cx="155" cy="104" r="4"/><circle cx="185" cy="104" r="4"/><circle cx="215" cy="104" r="4"/></g>
 <rect x="98" y="126" width="148" height="9" rx="4" fill="#cfa679"/><path d="M106 135H238V156H106Z" fill="#c1946a"/><path d="M106 145H238" stroke="#ad8159" stroke-width="2"/>
 <path d="M146 126q-1-9 11-9t11 9z" fill="#fffaf0"/><path d="M190 126q-1-9 11-9t11 9z" fill="#fffaf0"/>
 <g><path d="M262 88v6" stroke="#8d7a64" stroke-width="2.4"/><rect x="252" y="94" width="20" height="26" rx="9" fill="#e07a58"/><path d="M253 102h18M253 111h18" stroke="#c9603f" stroke-width="1.6"/><path d="M256 86h-8" stroke="#8d7a64" stroke-width="2.4"/></g>
 <circle cx="124" cy="158" r="7" fill="#8d7a64"/><circle cx="220" cy="158" r="7" fill="#8d7a64"/>
</g>
${GRASS}`,
}

const OKAYAMA: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#e3efdc"/><circle cx="28" cy="33" r="21" fill="#f6fbef"/><path d="M28 17C14 13 8 25 11 36 14 47 22 51 28 54 34 51 42 47 45 36 48 25 42 13 28 17Z" fill="#f6b3a6"/><path d="M28 17Q22 33 28 54" fill="none" stroke="#e8917f" stroke-width="2.4" stroke-linecap="round"/><path d="M28 18Q32 7 44 9 42 19 28 18Z" fill="#86b27a"/><circle cx="18" cy="37" r="4" fill="#f19c8c" opacity=".55"/>`,
  scene: `${hills('#dfe9df', '#cfe0cf')}
<g>
 <path d="M34 72h86v52H34z" fill="#fbf6ea"/><path d="M24 74 40 54h74l16 20z" fill="#7d8790"/><path d="M34 100h86v24H34z" fill="#8f99a1"/><g stroke="#f3efe4" stroke-width="1.8"><path d="M34 112 46 100M46 124l24-24M70 124l24-24M94 124l24-24M110 124l10-10M34 112l12 12M46 100l24 24M70 100l24 24M94 100l24 24"/></g>
 ${windows(
   [
     [52, 82],
     [92, 82],
   ],
   13,
   10,
   '#7d8790',
 )}
 <path d="M146 84h70v40h-70z" fill="#fbf6ea"/><path d="M137 86 151 68h60l14 18z" fill="#8a949c"/><path d="M146 106h70v18h-70z" fill="#a0a9b0"/>${windows(
   [
     [160, 92],
     [190, 92],
   ],
   11,
   9,
   '#8a949c',
 )}
</g>
<path d="M0 124H480V134H0Z" fill="#d9d2c3"/><path d="M0 124H480" stroke="#c0b7a4" stroke-width="2.5"/>
<path d="M0 134H480V180H0Z" fill="#cfe5e6"/><g stroke="#f1fafa" stroke-width="3" stroke-linecap="round"><path d="M28 148h26M60 160h20M256 146h34M318 158h28"/></g>
<g><path d="M270 126Q264 100 270 76" stroke="#a88f70" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M234 84Q232 50 270 48 308 50 306 84 270 66 234 84Z" fill="#a9c79a"/><g fill="none" stroke="#a9c79a" stroke-width="7" stroke-linecap="round"><path d="M238 78Q234 96 236 112M249 74Q246 98 248 120M260 72Q258 92 259 108M282 72Q283 94 281 112M293 74Q296 98 293 120M303 78Q306 96 303 110"/></g><g fill="none" stroke="#93b683" stroke-width="2.4" stroke-linecap="round"><path d="M249 72Q247 92 248 110M293 72Q295 92 293 110M270 56Q256 60 250 70M270 56Q284 60 292 70"/></g></g>
<g><path d="M124 148Q170 162 220 146L212 162Q170 170 134 162Z" fill="#c1946a"/><path d="M124 148Q170 162 220 146" fill="none" stroke="#a87c54" stroke-width="2.6"/><path d="M206 154 232 118" stroke="#a88f70" stroke-width="3" stroke-linecap="round"/><path d="M158 146 172 134 186 146Z" fill="#ead9b4"/><circle cx="172" cy="148" r="6" fill="#f3dcc6"/><path d="M164 158q8-8 16 0z" fill="#7fa3b5"/></g>
${GRASS}`,
}

const KOBE: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#d9e9f2"/><circle cx="28" cy="29" r="20" fill="#f3fafd"/><path d="M27 11v30" stroke="#8d7a64" stroke-width="2.6" stroke-linecap="round"/><path d="M29 13Q43 22 43 38H29Z" fill="#fffaf0"/><path d="M25 17Q14 26 13 38H25Z" fill="#e58a63"/><path d="M10 42H46Q43 52 36 53H20Q13 52 10 42Z" fill="#4f7f9c"/><path d="M0 56q7-5 14 0t14 0 14 0 14 0v12H0Z" fill="#8fbfd0"/>`,
  scene: `${hills('#dbe8e0', '#c8dccf')}
<g>${windows(
    [
      [34, 92],
      [66, 82],
      [268, 88],
      [300, 96],
    ],
    26,
    44,
    '#eee6d6',
  )}${windows(
    [
      [40, 98],
      [50, 98],
      [40, 108],
      [50, 108],
      [72, 90],
      [82, 90],
      [72, 100],
      [82, 100],
      [274, 96],
      [284, 96],
      [274, 106],
      [284, 106],
    ],
    5,
    5,
    '#b9d3dc',
  )}</g>
<g><path d="M118 46h34l-7 34 9 46h-38l9-46z" fill="#e5886c"/><path d="M118 46 146 80 116 126M152 46 124 80 154 126M125 80h20M121 62h28M121 102h28" fill="none" stroke="#c9654a" stroke-width="2.4" stroke-linejoin="round"/><rect x="113" y="40" width="44" height="9" rx="4" fill="#f7e7d6"/><path d="M135 40V30" stroke="#c9654a" stroke-width="2.6" stroke-linecap="round"/></g>
<path d="M0 126H480V180H0Z" fill="#cbe3ec"/><path d="M0 126H480" stroke="#d3c8b2" stroke-width="5"/><g stroke="#f1fafc" stroke-width="3" stroke-linecap="round"><path d="M34 148h30M92 160h24M300 146h32M322 160h20"/></g>
<g><path d="M178 136H286L276 158Q230 164 190 158Z" fill="#fffaf0"/><path d="M182 146H281L276 158Q230 164 190 158Z" fill="#5f8fae"/><rect x="200" y="122" width="62" height="14" rx="4" fill="#fbf3e0"/><rect x="210" y="111" width="36" height="12" rx="4" fill="#fffaf0"/><rect x="224" y="98" width="11" height="14" rx="2" fill="#e5886c"/>${windows(
    [
      [206, 126],
      [218, 126],
      [230, 126],
      [242, 126],
    ],
    7,
    6,
    '#a9cfdd',
  )}</g>
${GRASS}`,
}

const OSAKA: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#fbe0c4"/><circle cx="28" cy="31" r="21" fill="#fff4e0"/><path d="M8 40H48L43 52H13Z" fill="#e9d3a8"/><path d="M8 40H48" stroke="#cdb07a" stroke-width="2.4" stroke-linecap="round"/><g fill="#d99a55"><circle cx="17" cy="34" r="8"/><circle cx="39" cy="34" r="8"/><circle cx="28" cy="33" r="8.6"/></g><g fill="#a5562f"><path d="M10 31a8 8 0 0 1 14 0q-3 4-6 1t-8-1zM32 31a8 8 0 0 1 14 0q-3 4-6 1t-8-1zM20 30a8.6 8.6 0 0 1 16 0q-4 5-7 1t-9-1z"/></g><path d="M30 25 41 9" stroke="#b98f66" stroke-width="2.2" stroke-linecap="round"/><g stroke="#8fb374" stroke-width="1.8" stroke-linecap="round"><path d="M15 29l2-1M37 29l2-1M25 27l2 1"/></g>`,
  scene: `${hills('#e6e8e0', '#d9dfd6')}
<g><path d="M26 74h62v54H26z" fill="#f1dcc0"/><path d="M92 60h76v68H92z" fill="#f7ecd8"/><path d="M172 80h58v48h-58z" fill="#e8d6cf"/><path d="M234 68h50v60h-50z" fill="#f3e6cd"/>
 ${windows(
   [
     [36, 84],
     [54, 84],
     [72, 84],
     [182, 90],
     [198, 90],
     [214, 90],
     [243, 78],
     [262, 78],
     [243, 94],
     [262, 94],
   ],
   9,
   9,
   '#b9d3dc',
 )}
 <path d="M26 104h62v9H26zM172 106h58v8h-58z" fill="#e0a06c"/><path d="M234 110h50v8h-50z" fill="#8fb3a2"/>
 <g><path d="M112 98q-9 2-9 10 0 7-7 6M120 102q-4 5-3 12M140 102q4 5 3 12M148 98q9 2 9 10 0 7 7 6M130 103v12" fill="none" stroke="#d9694a" stroke-width="6" stroke-linecap="round"/><circle cx="130" cy="84" r="20" fill="#e07a58"/><path d="M113 74q17-10 34 0" fill="none" stroke="#fff4e0" stroke-width="4" stroke-linecap="round"/><circle cx="123" cy="86" r="3" fill="#3b3a40"/><circle cx="137" cy="86" r="3" fill="#3b3a40"/><ellipse cx="130" cy="94" rx="3.6" ry="3" fill="#b9533a"/></g></g>
<path d="M0 126H480V136H0Z" fill="#dccfb8"/><path d="M0 126H480" stroke="#c4b496" stroke-width="2.5"/><path d="M0 136H480V180H0Z" fill="#cfe4e8"/><g stroke="#f1fafb" stroke-width="3" stroke-linecap="round"><path d="M34 150h28M60 162h22M288 150h30M312 163h22"/></g>
<g><path d="M112 146H248L238 162Q180 168 122 162Z" fill="#f0bf55"/><path d="M116 153H244" stroke="#d9a23a" stroke-width="2.4"/><path d="M128 130H228V134H128Z" fill="#d9694a"/><path d="M134 134v12M160 134v12M196 134v12M222 134v12" stroke="#c9b28e" stroke-width="2.6"/></g>
${GRASS}`,
}

const KYOTO: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#e9e2f0"/><circle cx="28" cy="32" r="21" fill="#fbf8fd"/><path d="M28 50 8 28Q28 8 48 28Z" fill="#c58aa4"/><path d="M13 26Q28 13 43 26L40 30Q28 19 16 30Z" fill="#f7dfe6"/><path d="M28 50 14 23M28 50 21 19M28 50V17M28 50 35 19M28 50 42 23" stroke="#a96c88" stroke-width="1.6"/><circle cx="28" cy="50" r="3" fill="#d9a441"/>`,
  scene: `${hills('#e2e6dc', '#d0dcc8')}
<g stroke-linecap="round"><g stroke="#8fb57c" stroke-width="6"><path d="M262 132V52M282 132V44M302 132V56M322 132V48"/></g><g stroke="#739a62" stroke-width="1.8"><path d="M259 74h6M259 98h6M279 66h6M279 92h6M299 78h6M299 102h6M319 70h6M319 96h6"/></g><g fill="#a8c996"><path d="M262 62q-16-2-20 8 14 2 20-8zM282 54q15-6 22 4-13 6-22-4zM302 66q-15-4-21 5 13 5 21-5zM322 58q15-4 20 6-13 4-20-6zM262 84q14-3 18 6-12 4-18-6zM322 82q-15-3-19 6 12 4 19-6z"/></g></g>
<g><path d="M36 92h98v46H36z" fill="#e6d3b6"/><path d="M24 94 42 74h86l18 20z" fill="#7c838b"/><path d="M40 66h90l6 9H34z" fill="#8c939b"/><path d="M44 100h40v26H44z" fill="#a67f5c"/><g stroke="#e6d3b6" stroke-width="2"><path d="M50 100v26M56 100v26M62 100v26M68 100v26M74 100v26M80 100v26"/></g><path d="M92 100h36v38H92z" fill="#8f6b4c"/><path d="M90 98h40v17q-5 3-10 0t-10 0-10 0-10 0z" fill="#6d7fae"/><path d="M103 98v17M117 98v17" stroke="#5a6b97" stroke-width="1.6"/>
 <g transform="translate(8 0)"><path d="M150 98h82v40h-82z" fill="#eddcc2"/><path d="M140 100 156 82h72l14 18z" fill="#8a9199"/><path d="M196 106h28v32h-28z" fill="#8f6b4c"/><path d="M194 104h32v15q-5 3-11 0t-11 0-10 0z" fill="#c58aa4"/><path d="M157 106h30v19h-30z" fill="#a67f5c"/><path d="M163 106v19M169 106v19M175 106v19M181 106v19" stroke="#eddcc2" stroke-width="2"/></g></g>
<path d="M0 138H480V180H0Z" fill="#e5dcca"/><path d="M0 138H480" stroke="#cbbd9f" stroke-width="2.5"/><g fill="#d6cab2"><rect x="30" y="148" width="34" height="8" rx="4"/><rect x="92" y="156" width="40" height="8" rx="4"/><rect x="168" y="148" width="36" height="8" rx="4"/><rect x="244" y="154" width="38" height="8" rx="4"/></g>
${GRASS}`,
}

const NAGOYA: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#dcebe4"/><circle cx="28" cy="32" r="21" fill="#f6fbf7"/><path d="M14 46Q10 30 22 24 32 20 34 12 42 14 42 8 48 18 40 24 46 26 44 32 38 28 35 33 34 47 24 50 17 51 14 46Z" fill="#eebb4d"/><path d="M20 32q6 2 8 8M25 27q6 2 8 8" fill="none" stroke="#cf962c" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="43" r="2.2" fill="#3b3a40"/><path d="M0 57H56V68H0Z" fill="#8fb3a2"/><path d="M0 57H56" stroke="#739a88" stroke-width="2.4"/>`,
  scene: `${hills('#dfe8e0', '#cfdfd2')}
<g><path d="M92 134 106 104H220L234 134Z" fill="#cfc7b8"/><path d="M104 122h20M136 112h22M150 126h26M190 118h20" stroke="#b7ad9b" stroke-width="2.2" stroke-linecap="round"/>
 <path d="M116 84H210V104H116Z" fill="#fdf8ec"/><path d="M104 86Q112 82 122 72H204Q214 82 222 86Z" fill="#7fae9c"/><path d="M130 58H196V73H130Z" fill="#fdf8ec"/><path d="M119 60Q128 56 137 46H189Q198 56 207 60Z" fill="#8fbcaa"/><path d="M148 72 163 58 178 72Z" fill="#6f9f8d"/><path d="M137 46H189" stroke="#6f9f8d" stroke-width="3.5" stroke-linecap="round"/>
 <path d="M138 45q-4-6 1-9 0 5 5 8zM188 45q4-6-1-9 0 5-5 8z" fill="#eebb4d" stroke="#eebb4d" stroke-width="2" stroke-linejoin="round"/>${windows(
   [
     [126, 90],
     [142, 90],
     [158, 90],
     [174, 90],
     [190, 90],
     [140, 63],
     [180, 63],
   ],
   8,
   7,
   '#8b979c',
 )}</g>
${bush(58, 136, 1.15)}${bush(262, 136, 1.05, '#b4cfa4')}${bush(300, 138, 0.8)}
<path d="M0 134H480V180H0Z" fill="#cfe4e6"/><path d="M0 134H480" stroke="#c6bca6" stroke-width="5"/><g stroke="#f1fafa" stroke-width="3" stroke-linecap="round"><path d="M40 150h30M112 158h36M206 150h28M286 156h34"/></g>
${GRASS}`,
}

const SHIZUOKA: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#e8f0d2"/><circle cx="28" cy="32" r="21" fill="#fafcef"/><g fill="none" stroke="#c4c9a8" stroke-width="2.2" stroke-linecap="round"><path d="M23 13q-3 3 0 6t0 5M32 12q-3 3 0 6t0 6"/></g><path d="M13 29H43L40 50Q28 55 16 50Z" fill="#6f98a8"/><ellipse cx="28" cy="29" rx="15" ry="4.2" fill="#a9c76f"/><path d="M15 38H41.5" stroke="#dfeaec" stroke-width="2.4"/><path d="M34 60Q38 52 48 54 45 63 34 60Z" fill="#8bb35c"/><path d="M33 60Q28 53 20 56 23 64 33 60Z" fill="#a2c472"/>`,
  scene: `${hills('#dcebd6', '#cbe0c0')}
<g fill="#e9e3d5"><path d="M0 92H480v7H0Z"/><path d="M34 99h9v24h-9zM114 99h9v24h-9zM194 99h9v24h-9zM274 99h9v24h-9zM354 99h9v24h-9zM434 99h9v24h-9z"/></g><path d="M0 92H480" stroke="#cfc6b2" stroke-width="2.2"/>
<g><path d="M40 66H226Q262 68 284 88 284 91 278 91H40Q34 91 34 85V72Q34 66 40 66Z" fill="#fffdf6"/><path d="M34 82H274L281 87Q284 91 278 91H40Q34 91 34 85Z" fill="#6f93c4"/><path d="M236 70Q252 73 261 80H241Q236 80 236 75Z" fill="#7f95a5"/>${windows(
    [
      [48, 71],
      [64, 71],
      [80, 71],
      [96, 71],
      [112, 71],
      [142, 71],
      [158, 71],
      [174, 71],
      [190, 71],
      [206, 71],
    ],
    9,
    7,
    '#a9c9da',
  )}<path d="M130 66v25" stroke="#d8d2c4" stroke-width="2"/></g>
<path d="M0 128Q120 108 250 122 370 108 480 122V180H0Z" fill="#b8d49a"/>
<g fill="none" stroke="#93b974" stroke-width="9" stroke-linecap="round"><path d="M8 138Q120 118 246 132T474 132"/><path d="M8 154Q124 134 250 147T474 146"/><path d="M8 170Q124 151 250 162T474 160"/></g><g fill="none" stroke="#a9ca86" stroke-width="3" stroke-linecap="round"><path d="M12 136Q120 116 246 130T470 130M12 152Q124 132 250 145T470 144M12 168Q124 149 250 160T470 158"/></g>`,
}

const YOKOHAMA: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#f6dfe0"/><circle cx="28" cy="31" r="21" fill="#fff8f5"/><g fill="none" stroke="#d6c2bb" stroke-width="2.2" stroke-linecap="round"><path d="M22 11q-3 3 0 6M34 11q-3 3 0 6"/></g><path d="M11 40Q10 22 28 19 46 22 45 40 40 45 28 45T11 40Z" fill="#fffdf8" stroke="#e6d6c4" stroke-width="1.8"/><path d="M28 20q-1 7-8 11M28 20q1 7 8 11M28 20v12" fill="none" stroke="#dccab6" stroke-width="1.8" stroke-linecap="round"/><path d="M8 44H48V53H8Z" fill="#cfa679"/><path d="M8 48.500H48" stroke="#b58a5e" stroke-width="1.8"/>`,
  scene: `${hills('#e3e8ea', '#d5dfe2')}
<g><path d="M106 134 134 86 162 134" fill="none" stroke="#b9c3c9" stroke-width="5" stroke-linejoin="round"/><circle cx="134" cy="86" r="40" fill="none" stroke="#8fb3c4" stroke-width="4"/><circle cx="134" cy="86" r="31" fill="none" stroke="#c3d8e0" stroke-width="2"/><path d="M134 46V126M94 86H174M106 58 162 114M162 58 106 114" stroke="#c3d8e0" stroke-width="2"/>
 ${[
   [134, 46, '#e58a63'],
   [162, 58, '#f0bf55'],
   [174, 86, '#8fbcaa'],
   [162, 114, '#c58aa4'],
   [134, 126, '#e58a63'],
   [106, 114, '#f0bf55'],
   [94, 86, '#8fbcaa'],
   [106, 58, '#c58aa4'],
 ]
   .map(([x, y, fill]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${fill}"/>`)
   .join('')}<circle cx="134" cy="86" r="6" fill="#8fb3c4"/></g>
<g><path d="M196 94H314V134H196Z" fill="#c77f66"/><path d="M188 96 202 80H308L322 96Z" fill="#8f7f78"/><path d="M196 114H314" stroke="#e9c8b4" stroke-width="2.4"/>${windows(
    [
      [206, 101],
      [224, 101],
      [242, 101],
      [260, 101],
      [278, 101],
      [296, 101],
    ],
    9,
    9,
    '#f3dcc6',
  )}${[206, 230, 254, 278].map((x) => `<path d="M${x} 134V125a7 7 0 0 1 14 0V134Z" fill="#8a5644"/>`).join('')}</g>
<path d="M0 134H480V180H0Z" fill="#cbe1ec"/><path d="M0 134H480" stroke="#d6cbb6" stroke-width="5"/><g stroke="#f1f9fc" stroke-width="3" stroke-linecap="round"><path d="M34 150h32M94 160h24M196 150h36M272 160h28"/></g>
<g fill="none" stroke="#9aa8b0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M42 66q6-6 10 0 4-6 10 0M218 58q5-5 8 0 3-5 8 0"/></g>
${GRASS}`,
}

const TOKYO: CityPaper = {
  stamp: `<rect width="56" height="68" fill="#fbdfe6"/><circle cx="28" cy="32" r="21" fill="#fff7f9"/>${blossom(28, 33, 1.12, '#f2a8bd', '#e0708f')}${blossom(46, 57, 0.42, '#f2a8bd', '#e0708f')}${blossom(10, 12, 0.36, '#f2a8bd', '#e0708f')}`,
  scene: `${hills('#e8e6ec', '#dddfe6')}
<g><path d="M30 88h32v46H30zM66 72h30v62H66zM196 80h34v54h-34zM234 94h28v40h-28zM266 76h32v58h-32z" fill="#e6e3e6"/><path d="M100 98h26v36h-26zM168 100h26v34h-26z" fill="#efe9e2"/>${windows(
    [
      [37, 96],
      [49, 96],
      [37, 108],
      [49, 108],
      [72, 80],
      [84, 80],
      [72, 92],
      [84, 92],
      [72, 104],
      [84, 104],
      [203, 88],
      [216, 88],
      [203, 100],
      [216, 100],
      [240, 102],
      [251, 102],
      [273, 84],
      [285, 84],
      [273, 96],
      [285, 96],
      [273, 108],
      [285, 108],
    ],
    6,
    6,
    '#b9cddb',
  )}</g>
<g><path d="M147 44 141 82Q137 112 122 134H134Q147 112 160 134H172Q157 112 153 82Z" fill="#e5886c"/><path d="M147 30V46" stroke="#e5886c" stroke-width="3.5" stroke-linecap="round"/><path d="M141.5 78H152.500L154 88H140Z" fill="#fffaf0"/><path d="M137 104H157L159 111H135Z" fill="#fffaf0"/><path d="M144 62h6" stroke="#fffaf0" stroke-width="3"/></g>
<path d="M0 134H480V180H0Z" fill="#cfe3ec"/><path d="M0 134H480" stroke="#d3c8b2" stroke-width="5"/><g stroke="#f1f9fc" stroke-width="3" stroke-linecap="round"><path d="M40 150h30M110 158h28M190 150h34M262 158h26"/></g>
<g><path d="M330 158q-2-30-10-52" stroke="#b59a7c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M292 108a16 16 0 0 1 8-28 20 20 0 0 1 36-4 16 16 0 0 1 14 27 14 14 0 0 1-22 8 16 16 0 0 1-24 3 11 11 0 0 1-12-6Z" fill="#f6c3d0"/><g fill="#fbe0e7"><circle cx="312" cy="90" r="6"/><circle cx="332" cy="98" r="5"/><circle cx="328" cy="82" r="4"/></g></g>
${GRASS}<g fill="#f2a8bd"><ellipse cx="270" cy="126" rx="4" ry="2.6" transform="rotate(30 270 126)"/><ellipse cx="294" cy="146" rx="4" ry="2.6" transform="rotate(-24 294 146)"/><ellipse cx="348" cy="164" rx="4" ry="2.6"/></g>`,
}

export const PAPERS: Record<string, CityPaper> = {
  fukuoka: FUKUOKA,
  hiroshima: HIROSHIMA,
  okayama: OKAYAMA,
  kobe: KOBE,
  osaka: OSAKA,
  kyoto: KYOTO,
  nagoya: NAGOYA,
  shizuoka: SHIZUOKA,
  yokohama: YOKOHAMA,
  tokyo: TOKYO,
}
