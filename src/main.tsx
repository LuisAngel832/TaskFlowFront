import '@fontsource-variable/inter/opsz.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { startTheme } from './lib/theme'

const root = document.getElementById('root')
if (!root) throw new Error('Falta el elemento #root en index.html')

startTheme()
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
