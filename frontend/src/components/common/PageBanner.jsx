import { Link } from 'react-router-dom'
import { ChevronRight } from './Icons'

export default function PageBanner({ page, title, accent, image, children }) {
  return (
    <header className="relative isolate overflow-hidden bg-navy text-white">
      <img src={image} alt="" fetchPriority="high"
        className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[70%_30%] md:w-[57%]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/90 to-navy/55 md:from-43% md:via-navy/70 md:via-55% md:to-transparent md:to-80%" />
      <div className="site-container hero-rise py-10 md:py-14">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-100">
          <Link to="/" className="hover:underline">Home</Link>
          <ChevronRight size={15} /><span aria-current="page">{page}</span>
        </nav>
        <h1 className="mt-5 text-white">{title} <span className="text-emerald-300">{accent}</span></h1>
        <div className="mt-4 max-w-lg text-sm leading-relaxed text-slate-100 md:w-[47%] md:text-base">{children}</div>
      </div>
    </header>
  )
}
