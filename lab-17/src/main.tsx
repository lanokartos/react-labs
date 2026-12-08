import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

async function start() {
  const { startServer } = await import('../server/browser')
  await startServer()
  const root = document.getElementById('root')
  if (!root) {
    throw new Error('Root element #root not found')
  }
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

start()
