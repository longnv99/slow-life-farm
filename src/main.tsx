import { createRoot } from 'react-dom/client'
import { App } from './ui/App'
import { PlayRequest } from './ui/play'
import './ui/style.css'
import "./ui/hud.css"

import { initialize } from './ui/i18n/locale'
import { load } from './ui/i18n/catalogues'

const probe = document.createElement('canvas').getContext('webgl2')
probe?.getExtension('WEBGL_lose_context')?.loseContext()
void initialize(load).then(()=>{
  createRoot(document.getElementById('root')!).render(<App play={new PlayRequest()} supported={!!probe} />)
})
import './ui/mobile.css'
import './ui/language.css'
import "./ui/fishing.css"
