import multer from 'multer'

const receive = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0, parts: 2 },
}).single('image')

export function receiveImage(req, res, next) {
  receive(req, res, error => {
    if (error?.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Maximum image size is 5 MB' })
    }
    if (error || !req.file) {
      return res.status(400).json({ error: 'Send one file in the image field' })
    }
    next()
  })
}
