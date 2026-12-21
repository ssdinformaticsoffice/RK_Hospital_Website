import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pages, metadata } from './src/seo.js'

const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')

export function seoPlugin(siteUrl) {
  const origin = siteUrl?.trim().replace(/\/+$/,'') || ''
  if(origin && (new URL(origin).origin !== origin || !origin.startsWith('https://'))) {
    throw new Error('VITE_SITE_URL must be an HTTPS origin without a path')
  }
  return {
    name:'hospital-seo',
    apply:'build',
    enforce:'post',
    async writeBundle({dir}, bundle) {
      const banners = {
        '/':'consultation', '/about':'surgery', '/gallery':'theatre',
        '/contact':'reception', '/medical-store':'pharmacy',
      }
      const files = Object.keys(bundle)
      const template = await readFile(join(dir,'index.html'),'utf8')
      for(const path of Object.keys(pages)) {
        const {title,url,meta,hospital}=metadata(path,origin)
        const banner = files.find(file => file.startsWith('assets/'+banners[path]+'-') && file.endsWith('.webp'))
        const tags = [
          ...(banner ? ['<link rel="preload" as="image" fetchpriority="high" href="/'+banner+'">'] : []),
          '<title>'+escape(title)+'</title>',
          '<link data-rk-seo rel="canonical" href="'+escape(url)+'">',
          ...Object.entries(meta).map(([key,value])=>'<meta data-rk-seo '+(key.startsWith('og:')?'property':'name')+'="'+key+'" content="'+escape(value)+'">'),
          '<script data-rk-seo type="application/ld+json">'+JSON.stringify(hospital)+'</script>',
        ]
        const folder=join(dir,path.slice(1))
        await mkdir(folder,{recursive:true})
        await writeFile(join(folder,'index.html'),template.replace(/<title>.*?<\/title>/,()=>tags.join('\n    ')))
      }
      let robots='User-agent: *\nAllow: /\n'
      if(origin) {
        const urls=Object.keys(pages).map(path=>'  <url><loc>'+escape(origin+path)+'</loc></url>')
        await writeFile(join(dir,'sitemap.xml'),['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...urls,'</urlset>'].join('\n'))
        robots+='Sitemap: '+origin+'/sitemap.xml\n'
      } else {
        this.warn('VITE_SITE_URL is unset. Sitemap generation will start once the domain is configured.')
      }
      await writeFile(join(dir,'robots.txt'),robots)
    }
  }
}

