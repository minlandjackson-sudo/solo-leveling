/**
 * Ascendant - Icon generator.
 *
 * Renders resources/logo.svg with Electron and writes:
 *   resources/icon.png  (1024x1024, used by electron-builder)
 *   resources/icon.ico  (16-256 px, Windows)
 *
 * Run with: npm run icons
 */

const { app, BrowserWindow, nativeImage } = require('electron')
const { readFileSync, writeFileSync } = require('fs')
const { join } = require('path')

const RESOURCES = join(__dirname, '..', 'resources')
const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256]

/** Packs PNG buffers into a single .ico file (PNG-compressed entries). */
function buildIco(images) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(images.length, 4)

  const entries = []
  let offset = 6 + images.length * 16
  for (const { size, png } of images) {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size >= 256 ? 0 : size, 0) // width (0 = 256)
    entry.writeUInt8(size >= 256 ? 0 : size, 1) // height
    entry.writeUInt8(0, 2) // palette
    entry.writeUInt8(0, 3) // reserved
    entry.writeUInt16LE(1, 4) // color planes
    entry.writeUInt16LE(32, 6) // bits per pixel
    entry.writeUInt32LE(png.length, 8)
    entry.writeUInt32LE(offset, 12)
    entries.push(entry)
    offset += png.length
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)])
}

app.whenReady().then(async () => {
  const svg = readFileSync(join(RESOURCES, 'logo.svg'), 'utf8')
  const win = new BrowserWindow({
    width: 1024,
    height: 1024,
    show: false,
    frame: false,
    transparent: true,
    webPreferences: { offscreen: true }
  })
  const html =
    '<html><body style="margin:0;background:transparent;overflow:hidden">' +
    svg.replace('<svg ', '<svg style="display:block;width:1024px;height:1024px" ') +
    '</body></html>'
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html))
  await new Promise((resolve) => setTimeout(resolve, 300))

  const image = await win.capturePage({ x: 0, y: 0, width: 1024, height: 1024 })
  const full = image.resize({ width: 1024, height: 1024, quality: 'best' })
  writeFileSync(join(RESOURCES, 'icon.png'), full.toPNG())

  const images = ICO_SIZES.map((size) => ({
    size,
    png: nativeImage
      .createFromBuffer(full.toPNG())
      .resize({ width: size, height: size, quality: 'best' })
      .toPNG()
  }))
  writeFileSync(join(RESOURCES, 'icon.ico'), buildIco(images))

  console.info('Wrote resources/icon.png and resources/icon.ico')
  app.quit()
})
