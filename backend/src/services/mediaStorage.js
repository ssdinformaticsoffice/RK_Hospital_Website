import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import Media from '../models/Media.js'

export const uploadRoot = resolve(process.env.UPLOAD_DIR || join(import.meta.dirname, '../../uploads'))

export async function saveMedia(src, data) {
  await Media.updateOne({ _id: src }, { $setOnInsert: { data, contentType: 'image/webp' } }, { upsert: true })
}

export async function migrateLocalMedia() {
  const folders = ['doctors', 'gallery', 'medicines', 'hospital']
  let imported = 0
  for (const folder of folders) {
    let names
    try { names = await readdir(join(uploadRoot, folder)) }
    catch (error) { if (error.code === 'ENOENT') continue; throw error }
    for (const name of names) {
      if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.webp$/.test(name)) continue
      const src = `/uploads/${folder}/${name}`
      if (await Media.exists({ _id: src })) continue
      const data = await readFile(join(uploadRoot, folder, name))
      await saveMedia(src, data)
      imported++
    }
  }
  if (imported) console.log(`Imported ${imported} local image(s) into MongoDB.`)
}
