import { Link } from 'react-router-dom'
import { ArrowRight } from '../common/Icons'
import GalleryGrid from '../common/GalleryGrid'
import { useGallery } from '../../gallery'

export default function GallerySection() {
  const {photos} = useGallery()
  if(!photos.length)return null
  return (
    <section aria-labelledby="gallery-title" className="site-container pb-section">
      <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
        <div className="text-center md:col-start-2">
          <span className="section-label">Gallery</span>
          <h2 id="gallery-title" className="mt-3 font-extrabold">Hospital Gallery</h2>

        </div>
        <Link to="/gallery"
          className="flex min-h-11 cursor-pointer items-center justify-self-center gap-2 font-semibold text-brand hover:underline md:justify-self-end">
          View Gallery <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <GalleryGrid photos={photos.slice(0, 4)} preview />
    </section>
  )
}

