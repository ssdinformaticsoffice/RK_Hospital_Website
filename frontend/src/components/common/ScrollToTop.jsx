import { useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUp } from 'lucide-react'

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const [visible, setVisible] = useState(false)

  useLayoutEffect(() => {
    let observer, timer
    if (hash) {
      const scroll = () => {
        const target = document.getElementById(hash.slice(1))
        if (!target) return false
        target.scrollIntoView()
        observer?.disconnect()
        return true
      }
      if (!scroll()) {
        observer = new MutationObserver(scroll)
        observer.observe(document.getElementById('root'), {childList:true, subtree:true})
        timer = setTimeout(() => observer.disconnect(), 12000)
      }
    }
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' })

    const update = () => setVisible(window.scrollY > 300)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      observer?.disconnect()
      clearTimeout(timer)
    }
  }, [pathname, hash])

  function backToTop() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('root')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }

  if (!visible) return null
  return (
    <button type="button" aria-label="Scroll to top" title="Scroll to top" onClick={backToTop}
      className="fixed right-5 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4rem)] z-20 grid size-11 cursor-pointer place-items-center rounded-full bg-navy text-white shadow-lg ring-2 ring-white hover:bg-brand motion-safe:transition-transform motion-safe:hover:-translate-y-1">
      <ArrowUp size={22} aria-hidden="true" />
    </button>
  )
}
