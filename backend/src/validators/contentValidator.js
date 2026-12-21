const text = max => value => typeof value === 'string' && value.trim().length > 0 && value.length <= max
const path = value => text(500)(value) && /^\/(?!\/)[^\s\\\x00-\x1f]*$/.test(value)
const flag = value => typeof value === 'boolean'
const list = (check, max = 50) => value => Array.isArray(value) && value.length <= max && value.every(check)
const shape = (required, optional = {}) => value => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const fields = { ...required, ...optional }
  return Object.keys(required).every(key => Object.hasOwn(value, key)) &&
    Object.keys(value).every(key => Object.hasOwn(fields, key) && fields[key](value[key]))
}

const title = text(150)
const description = text(3000)
const card = { image: path, visible: flag, link: path }
const button = shape({ label: text(60), link: path })
export const sections = {
  home: shape({ title, description }, {
    badge: title, image: path, buttons: list(button, 3), highlights: list(title, 12),
    intro: shape({ title, description }, { image: path, link: path }),
  }),
  about: shape({ title, description }, {
    image: path, history: description, mission: description, vision: description,
    infrastructure: list(title),
  }),
  services: shape({ items: list(shape({ name: title, summary: description }, {
    ...card, details: list(text(500)),
  })) }, { title, description }),
  facilities: shape({ items: list(shape({ title, description }, {
    ...card, icon: value => ['Ambulance', 'HeartHandshake', 'Microscope'].includes(value),
  })) }, { title, description }),
}

export function validateContent(req, res, next) {
  const valid = shape({
    action: value => ['draft', 'publish'].includes(value),
    content: sections[req.params.section],
  })
  if (!valid(req.body)) return res.status(400).json({ error: 'Invalid action or section content' })
  next()
}
