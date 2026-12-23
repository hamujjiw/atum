// Gambar kucing untuk Buku JFT: node tools/buku-jft/cats.mjs
// Diambil dari komponen `Cat` yang sama dengan aplikasi (maskot 2.5D), bukan dari berkas rig lama,
// lalu disimpan sebagai PNG transparan di tools/buku-jft/kucing/.
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const POSES = ['idle', 'happy', 'cheer', 'wave', 'talk']
const CATS = ['atum', 'miko', 'ace', 'mochi']
const server = await createServer({ server: { port: 5287, strictPort: true }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
)
const page = await browser.newPage({ deviceScaleFactor: 2, reducedMotion: 'reduce' })
await page.goto('http://localhost:5287/mulai')
await page.waitForLoadState('networkidle')
await page.evaluate(
  async ([cats, poses]) => {
    const pick = async (path) => {
      const module = await import(path)
      return module.default ?? module
    }
    const { createElement } = await pick('/@id/react')
    const { createRoot } = await pick('/@id/react-dom/client')
    const { Cat } = await import('/src/components/ui/Cat.tsx')
    document.documentElement.dataset.theme = 'light'
    document.body.innerHTML = '<div id="kucing" style="position:fixed;inset:0;overflow:auto"></div>'
    document.documentElement.style.background = document.body.style.background = 'transparent'
    const cell = (mascot, pose) =>
      createElement(
        'div',
        { key: mascot + pose, id: `${mascot}-${pose}`, style: { width: 200, float: 'left' } },
        createElement(Cat, {
          mascot,
          mood: pose === 'talk' ? 'idle' : pose,
          talking: pose === 'talk',
          expression: pose === 'talk' ? 'happy' : undefined,
          wear: null,
          look: null,
          size: 200,
          animated: false,
          tight: true,
        }),
      )
    createRoot(document.getElementById('kucing')).render(
      cats.flatMap((cat) => poses.map((pose) => cell(cat, pose))),
    )
  },
  [CATS, POSES],
)
await page.waitForTimeout(1500)
for (const cat of CATS)
  for (const pose of POSES)
    writeFileSync(
      `tools/buku-jft/kucing/${cat}-${pose}.png`,
      await page.locator(`#${cat}-${pose}`).screenshot({ omitBackground: true }),
    )
await browser.close()
await server.close()
