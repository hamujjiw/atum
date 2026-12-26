import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-800.css'
import '@fontsource/plus-jakarta-sans/latin-ext-600.css'
import '@fontsource/plus-jakarta-sans/latin-ext-700.css'
import '@fontsource/plus-jakarta-sans/latin-ext-800.css'
import '@/styles/reset.css'
import '@/styles/tokens.css'
import '@/styles/global.css'
import { Aplikasi } from './Aplikasi'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Aplikasi />
  </StrictMode>,
)
