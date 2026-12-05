import { Capacitor } from '@capacitor/core'
import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import { isFramed } from './showcase/protocol'

const root = document.getElementById('root')
if (!root) throw new Error('#root missing from index.html')

function mount(node: ReactNode) {
  createRoot(root as HTMLElement).render(<StrictMode>{node}</StrictMode>)
}

/** Laptops and tablets get the app inside a phone frame; phones and the APK get the app itself. */
function wantsShowcase(): boolean {
  return !isFramed() && !Capacitor.isNativePlatform() && window.matchMedia('(min-width: 900px) and (min-height: 600px)').matches
}

// Inside the showcase phone the app scrolls like a handset: no desktop scrollbar gutter.
if (isFramed()) document.documentElement.dataset.framed = ''

if (wantsShowcase()) {
  void import('./showcase/showcase').then(({ Showcase }) => mount(<Showcase />))
} else {
  void Promise.all([import('./i18n'), import('./app/app'), import('./lib/native')]).then(([, { App }, { setupNative }]) => {
    mount(<App />)
    void setupNative()
  })
}
