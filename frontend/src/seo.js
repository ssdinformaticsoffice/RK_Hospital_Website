export const pages = {
  '/': ['', 'Explore hospital services, facilities and doctor OPD timings in Akbarpur, Ambedkar Nagar. Find contact details and check medicine availability.'],
  '/about': ['About Us', 'Learn about medical, surgical and maternity care, diagnostic services and hospital facilities in Akbarpur, Ambedkar Nagar.'],
  '/gallery': ['Hospital Gallery', 'Browse the hospital gallery for images of consultation rooms, patient care areas and facilities in Akbarpur.'],
  '/medical-store': ['Medical Store', 'Check published medicine stock, pack sizes, purchase and selling prices, pharmacy licence details and working hours in Akbarpur.'],
  '/contact': ['Contact & Directions', 'Find the hospital on Jalalpur Road in Akbarpur. Call, send an enquiry or use WhatsApp to confirm consultation timings.'],
}

export function metadata(path, origin, settings = {}) {
  const [label, description] = pages[path]
  const name = settings.name || 'RK Hospital & Medical Centre'
  const title = label ? label+' | '+name+' | Akbarpur' : name+' | Akbarpur, Ambedkar Nagar'
  const url = origin+path
  const image = origin+'/hospital-preview.webp'
  const hospital = {
    '@context':'https://schema.org', '@type':'Hospital', name,
    telephone:'+91'+(settings.phone || '9170426075'),
    address:settings.address || 'Jalalpur Road, Sadarpur, Akbarpur, Ambedkar Nagar, Uttar Pradesh, India',
    ...(origin && {url:origin+'/', '@id':origin+'/#hospital'}),
    ...(settings.logo && {logo:settings.logo}),
    ...(settings.email && {email:settings.email}),
    ...(settings.mapUrl && {hasMap:settings.mapUrl}),
  }
  const social = [settings.facebook,settings.instagram,settings.linkedin,settings.youtube].filter(Boolean)
  if(social.length) hospital.sameAs=social
  return {title,url,hospital,meta:{
    description, 'og:type':'website', 'og:locale':'en_IN', 'og:site_name':name,
    'og:title':title, 'og:description':description, 'og:url':url, 'og:image':image,
    'og:image:alt':'Illustration of a hospital corridor',
    'twitter:card':'summary_large_image', 'twitter:title':title,
    'twitter:description':description, 'twitter:image':image,
  }}
}

export function updateMetadata(path, settings) {
  path=path.replace(/\/+$/,'') || '/'
  document.head.querySelectorAll('[data-rk-seo]').forEach(node=>node.remove())
  function append(tag,attrs,content) {
    const node=document.createElement(tag)
    node.dataset.rkSeo=''
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value)
    if(content)node.textContent=content
    document.head.append(node)
  }
  if(!Object.hasOwn(pages,path)) {
    document.title='Page not found | '+settings.name
    append('meta',{name:'robots',content:'noindex'})
    return
  }
  const origin = import.meta.env.VITE_SITE_URL?.trim().replace(/\/+$/,'') || location.origin
  const {title,url,hospital,meta}=metadata(path,origin,settings)
  document.title=title
  append('link',{rel:'canonical',href:url})
  for(const [key,content] of Object.entries(meta)) {
    append('meta',{[key.startsWith('og:')?'property':'name']:key,content})
  }
  append('script',{type:'application/ld+json'},JSON.stringify(hospital))
}
