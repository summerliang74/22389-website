import { cpSync, copyFileSync, createReadStream, mkdirSync } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { downloadHeaders, downloadPath, parts } from './src/decodeCad.js'

const root = import.meta.dirname
const output = resolve(root, 'dist')

function serveCad(directory) {
  return server => {
    server.middlewares.use((req, res, next) => {
      if (req.url.split('?')[0] !== downloadPath || !['GET', 'HEAD'].includes(req.method)) return next()
      res.writeHead(200, downloadHeaders)
      if (req.method === 'HEAD') return res.end()
      async function* readParts() {
        for (const path of parts) yield* createReadStream(resolve(directory, '.' + path))
      }
      pipeline(readParts(), res).catch(error => res.destroy(error))
    })
  }
}

function copyStaticSiteAssets() {
  return {
    name: 'copy-static-site-assets',
    configureServer: serveCad(root),
    configurePreviewServer: serveCad(output),
    closeBundle() {
      mkdirSync(resolve(output, 'assets'), { recursive: true })
      mkdirSync(resolve(output, 'downloads'), { recursive: true })
      for (const path of parts) copyFileSync(root + path, output + path)

      for (const directory of ['images', 'sponsors']) {
        cpSync(resolve(root, 'assets', directory), resolve(output, 'assets', directory), {
          recursive: true,
          filter: source => !/\.jpe?g$/i.test(source),
        })
      }

      for (const file of ['_headers', 'robots.txt', 'sitemap.xml']) {
        copyFileSync(resolve(root, file), resolve(output, file))
      }
    },
  }
}

export default defineConfig({
  plugins: [vue(), copyStaticSiteAssets()],
  publicDir: false,
  ssgOptions: {
    includedRoutes: () => [
      '/',
      '/uniform',
      '/resource',
      '/seasons/powerplay',
      '/seasons/centerstage',
      '/seasons/into-the-deep',
      '/seasons/decode',
    ],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
