import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import sharp from 'sharp'
import { requireAdmin } from '../middlewares/authMiddleware.js'
import { receiveImage } from '../middlewares/uploadMiddleware.js'

const router = Router()
const root = resolve(process.env.UPLOAD_DIR || join(import.meta.dirname, '../../uploads'))
const folders = new Set(['doctors', 'gallery', 'medicines', 'hospital'])
const formats = new Map([['image/jpeg', 'jpeg'], ['image/png', 'png'], ['image/webp', 'webp']])

function checkFolder(req, res, next) {
  if (!folders.has(req.params.folder)) return res.sendStatus(404)
  next()
}

router.post('/api/admin/uploads/:folder', requireAdmin, checkFolder, receiveImage, async (req, res) => {
  const { buffer, mimetype } = req.file
  const invalid = () => res.status(415).json({ error: 'Expected a valid static JPEG, PNG or WebP up to 20 megapixels' })
  if (!formats.has(mimetype)) return invalid()
  let result
  try {
    const image = sharp(buffer, { limitInputPixels: 20000000, failOn: 'warning' })
    const meta = await image.metadata()
    if (meta.format !== formats.get(mimetype) || meta.pages > 1) return invalid()
    result = await image.rotate().resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer({ resolveWithObject: true })
  } catch {
    return invalid()
  }
  const { folder } = req.params
  const dir = join(root, folder)
  const name = randomUUID() + '.webp'
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, name), result.data, { flag: 'wx' })
  const { width, height } = result.info
  res.status(201).json({ src: '/uploads/' + folder + '/' + name, width, height })
})

router.get('/uploads/:folder/:name', checkFolder, (req, res) => {
  const { folder, name } = req.params
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.webp$/.test(name)) return res.sendStatus(404)
  res.set('Cross-Origin-Resource-Policy', 'cross-origin')
  res.sendFile(name, { root: join(root, folder), immutable: true, maxAge: '1y' })
})

export default router

