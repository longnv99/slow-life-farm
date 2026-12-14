import { createRoot } from 'react-dom/client'
import { App } from './ui/App'
import './ui/style.css'

const probe = document.createElement('canvas').getContext('webgl2')
probe?.getExtension('WEBGL_lose_context')?.loseContext()
createRoot(document.getElementById('root')!).render(<App supported={!!probe} />)
