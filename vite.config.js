import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import contactHandler from './api/contact.js'
import activityHandler from './api/activity.js'

function localContactApi() {
  function install(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = req.url?.split('?')[0]
      if (path !== '/api/contact' && path !== '/api/activity') return next()
      res.status = code => { res.statusCode = code; return res }
      res.json = data => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(data))
      }
      if (path === '/api/activity') return activityHandler(req, res)
      try {
        let body = ''
        for await (const chunk of req) {
          body += chunk.toString()
          if (Buffer.byteLength(body) > 16384) return res.status(413).json({ error: 'Letter too large.' })
        }
        req.body = body
        await contactHandler(req, res)
      } catch {
        if (!res.writableEnded) res.status(500).json({ error: 'Unable to process letter.' })
      }
    })
  }
  return { name: 'local-contact-api', configureServer: install, configurePreviewServer: install }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['RESEND_API_KEY', 'CONTACT_FROM_EMAIL']) {
    if (!process.env[key] && env[key]) process.env[key] = env[key]
  }
  return {
    define: {
      __WEB3FORMS_ACCESS_KEY__: JSON.stringify(process.env.WEB3FORMS_ACCESS_KEY || env.WEB3FORMS_ACCESS_KEY || ''),
    },
    plugins: [react(), tailwindcss(), localContactApi()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  }
})
