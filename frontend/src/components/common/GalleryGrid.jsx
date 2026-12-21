import { Expand } from 'lucide-react'
import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from './Icons'
export default function GalleryGrid({ photos, preview = false }) {
  const dialog = useRef(null)
  const [index, setIndex] = useState(0)
  if (!photos.length) return null
  const current = photos[index] || photos[0]

  function openPhoto(position) {
    setIndex(position)
    dialog.current.showModal()
  }

  function move(step) {
    setIndex(previous => (previous + step + photos.length) % photos.length)
  }

  return (
    <>
      <div className={preview
        ? 'mt-4 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-4 md:gap-5'
        : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[clamp(210px,19vw,280px)]'}>
        {photos.map(({ _id, src, title, category }, position) => (
          <button type="button" key={_id} onClick={() => openPhoto(position)}
            aria-label={'View image: ' + title} aria-haspopup="dialog"
            className={'group relative cursor-zoom-in overflow-hidden bg-navy ' + (preview
              ? 'aspect-[3/2] rounded-xl'
              : 'aspect-[3/2] rounded-2xl lg:aspect-auto ' + (photos.length <= 4 || position === 0 || position >= 5 ? 'lg:col-span-2' : ''))}>
            <img src={src} alt="" loading="lazy"
              className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
            {!preview && (
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-slate-950/95 to-transparent px-5 pt-16 pb-5 text-left font-semibold text-white">
                <span className="mb-1 block text-[10px] tracking-widest text-emerald-200 uppercase">{category}</span>
                <Expand size={17} className="float-right ml-2 mt-1" />
                {title}
              </span>
            )}
          </button>
        ))}
      </div>
      <dialog ref={dialog} aria-label="Hospital gallery"
        className="fixed inset-0 m-auto w-[min(94vw,64rem)] rounded-card bg-navy text-white backdrop:bg-black/80"
        onKeyDown={event => {
          if (event.key === 'ArrowLeft') move(-1)
          if (event.key === 'ArrowRight') move(1)
        }}>
        <div className="flex items-center justify-between px-4 py-1">
          <span className="text-sm">{current.category}</span>
          <button type="button" aria-label="Close gallery" onClick={() => dialog.current.close()}
            className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-white/10"><X /></button>
        </div>
        <img src={current.src} alt={current.title} loading="lazy" className="h-[56dvh] w-full bg-black/30 object-contain" />
        <div className="flex items-center justify-between gap-2 p-3">
          <button type="button" aria-label="Previous image" onClick={() => move(-1)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronLeft /></button>
          <p aria-live="polite" className="text-center text-sm">{current.title} &middot; {photos.indexOf(current) + 1} / {photos.length}{current.caption && <span className="block mt-1 text-slate-200 wrap-anywhere">{current.caption}</span>}</p>
          <button type="button" aria-label="Next image" onClick={() => move(1)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20"><ChevronRight /></button>
        </div>
      </dialog>
    </>
  )
}

