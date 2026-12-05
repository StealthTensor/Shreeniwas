import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Link previews (WhatsApp, Telegram) need absolute og:image URLs. On Vercel the production
 * domain is a build-time system variable; SITE_URL overrides it. Without either, URLs stay relative.
 */
function siteUrl(): string {
  const explicit = process.env.SITE_URL?.replace(/\/+$/, '')
  if (explicit) return explicit
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return vercel ? `https://${vercel}` : ''
}

function siteUrlInHtml(): Plugin {
  return {
    name: 'site-url-in-html',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl()),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrlInHtml()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
})
