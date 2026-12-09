/**
 * Ascendant - Custom background images
 *
 * The user picks an image with the native file dialog. We copy it into
 * the app's own data folder (so the original can be moved or deleted)
 * and serve it to the renderer through a private `ascendant-media://`
 * protocol. The renderer never receives a file system path, and the
 * protocol only serves files from that one folder.
 */

import { app, dialog, ipcMain, net, protocol, type BrowserWindow } from 'electron'
import { copyFile, mkdir, readdir, rm, stat } from 'fs/promises'
import { basename, extname, join, relative, resolve, sep } from 'path'
import { pathToFileURL } from 'url'

export const MEDIA_SCHEME = 'ascendant-media'

const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif']
const MAX_IMAGE_BYTES = 25 * 1024 * 1024

export interface BackgroundPickResult {
  url: string
  name: string
}

function backgroundsDir(): string {
  return join(app.getPath('userData'), 'backgrounds')
}

async function clearBackgrounds(): Promise<void> {
  const dir = backgroundsDir()
  const entries = await readdir(dir).catch(() => [] as string[])
  await Promise.all(entries.map((entry) => rm(join(dir, entry), { force: true })))
}

/**
 * Must run before `app.whenReady()`: lets the custom scheme load like a
 * normal, secure origin (needed for <img>/CSS backgrounds).
 */
export function registerMediaScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: MEDIA_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } }
  ])
}

/** Serve ascendant-media://background/<file> from the backgrounds folder only */
function handleMediaProtocol(): void {
  protocol.handle(MEDIA_SCHEME, async (request) => {
    const { host, pathname } = new URL(request.url)
    if (host !== 'background') return new Response('Not found', { status: 404 })

    const root = backgroundsDir()
    const target = resolve(root, decodeURIComponent(pathname).replace(/^\/+/, ''))
    const rel = relative(root, target)
    if (!rel || rel.startsWith('..') || rel.includes(sep) || !ALLOWED_EXTENSIONS.includes(extname(target).toLowerCase())) {
      return new Response('Forbidden', { status: 403 })
    }

    try {
      return await net.fetch(pathToFileURL(target).toString())
    } catch {
      return new Response('Not found', { status: 404 })
    }
  })
}

export function registerBackgroundHandlers(getWindow: () => BrowserWindow | null): void {
  handleMediaProtocol()

  ipcMain.handle('appearance:pick-background', async (): Promise<BackgroundPickResult | null> => {
    const window = getWindow()
    const options = {
      title: 'Choose a background image',
      properties: ['openFile' as const],
      filters: [{ name: 'Images', extensions: ALLOWED_EXTENSIONS.map((e) => e.slice(1)) }]
    }
    const result = window ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
    if (result.canceled || result.filePaths.length === 0) return null

    const source = result.filePaths[0]
    const ext = extname(source).toLowerCase()
    if (!ALLOWED_EXTENSIONS.includes(ext)) throw new Error('Unsupported image type')
    const { size } = await stat(source)
    if (size > MAX_IMAGE_BYTES) throw new Error('Image is larger than 25 MB')

    // Unique name so the renderer never shows a cached older image
    const fileName = `background-${Date.now()}${ext}`
    await mkdir(backgroundsDir(), { recursive: true })
    await clearBackgrounds()
    await copyFile(source, join(backgroundsDir(), fileName))

    return { url: `${MEDIA_SCHEME}://background/${fileName}`, name: basename(source) }
  })

  ipcMain.handle('appearance:clear-background', async (): Promise<void> => {
    await clearBackgrounds()
  })
}
