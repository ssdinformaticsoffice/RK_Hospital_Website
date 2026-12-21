import { useState } from 'react'
import { Maximize2 } from 'lucide-react'
import PageBanner from '../components/common/PageBanner'
import GalleryGrid from '../components/common/GalleryGrid'
import { useGallery } from '../gallery'
import theatre from '../assets/theatre.webp'

export default function Gallery() {
  const [selected, setSelected] = useState('All')
  const {photos,status,retry} = useGallery()
  const categories = ['All', ...new Set(photos.map(photo=>photo.category))]
  const active = categories.includes(selected)?selected:'All'
  const photosFor = category => category==='All'?photos:photos.filter(photo=>photo.category===category)
  const images = photosFor(active)
  return (
    <main className="bg-surface pb-section">
      <PageBanner page="Gallery" title="Hospital" accent="Gallery" image={theatre}>
        <p>Explore consultation rooms, patient care areas and surgical facilities.</p>
        <p className="mt-3 text-xs">Banner image is an illustration.</p>
      </PageBanner>
      <div className="site-container relative -mt-5">
        {!photos.length ? <div className="rounded-2xl bg-white p-8 text-center shadow-sm" role="status">
          {status==='error'?<>Gallery unavailable. <button className="text-brand underline" onClick={retry}>Retry</button></>:
            status==='loading'?'Loading gallery...':'No images have been published yet.'}
        </div> : <>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-4 shadow-[0_10px_35px_#1034490d]">
          <div role="group" aria-label="Filter gallery" className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
            {categories.map(category => (
              <button key={category} type="button" aria-pressed={active === category}
                onClick={() => setSelected(category)}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-full border border-line px-1 text-xs font-semibold text-navy transition-colors hover:border-brand aria-pressed:bg-navy aria-pressed:text-white sm:gap-2 sm:px-4 sm:text-sm">
                {category}<span className="opacity-80">({photosFor(category).length})</span>
              </button>
            ))}
          </div>
          <span className="hidden items-center gap-2 text-xs lg:flex"><Maximize2 size={15} /> Select an image to enlarge</span>
        </div>
        <p className="sr-only" aria-live="polite">{images.length} images</p>
        <div className="mt-7"><GalleryGrid key={active} photos={images} /></div>
        </>}
      </div>
    </main>
  )
}

