import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readdirSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

/* Lists what is in public/assets, so a photo appears as soon as you drop it in
   and a missing one never becomes a broken image or a 404. */
function listAssets(dir: string, root = dir): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    return e.isDirectory() ? listAssets(p, root) : [relative(root, p).replaceAll('\\', '/')]
  })
}

export default defineConfig(() => ({
  base: './',
  plugins: [
    react(),
    {
      name: 'asset-manifest',
      configureServer(server) {
        const restart = (f: string) => { if (f.replaceAll('\\', '/').includes('/public/assets/')) server.restart() }
        server.watcher.on('add', restart)
        server.watcher.on('unlink', restart)
      },
    },
  ],
  define: { __ASSETS__: JSON.stringify(listAssets('public/assets').filter((f) => !f.startsWith('camera/'))) },
}))
