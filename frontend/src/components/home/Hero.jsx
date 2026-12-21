import { useSettings } from '../../WebsiteSettings'
import { ArrowRight } from '../common/Icons'
import { Link } from 'react-router-dom'
import consultation from '../../assets/consultation.webp'
import corridor from '../../assets/corridor.webp'

export default function Hero() {
  const {name}=useSettings()
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-20 hidden bg-cover bg-center lg:block" style={{backgroundImage: "url(" + corridor + ")"}} />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#032b2c] via-[#052d38] to-[#092038] lg:from-[#032b2c]/98 lg:via-[#052d38]/80 lg:to-[#092038]/55" />
      <div className="site-container grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-10 xl:py-10">
        <div className="hero-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-green-300 px-3 py-1.5 text-[10px] font-semibold tracking-widest uppercase sm:text-xs">
            Compassion <span className="text-green-400">&bull;</span> Trust <span className="text-accent">&bull;</span> Care
          </p>
          <h1 id="hero-title" className="mt-5 text-[clamp(1.65rem,8.6vw,3.75rem)] leading-[1.12] text-white lg:text-[clamp(2.5rem,4.35vw,3.75rem)]">
            <span className="text-green-400">Better</span> <span className="text-accent">Care,</span>
            <br />Healthier Families.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/95 sm:text-lg">
            From everyday check-ups to specialist care, {name} serves families in Akbarpur and across Ambedkar Nagar.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 text-sm sm:text-base">
            <a href="#specialities" className="btn btn-primary group">
              Explore Services
              <ArrowRight size={18} className="motion-safe:transition-transform group-hover:translate-x-1" />
            </a>
            <Link to="/contact" className="btn btn-outline bg-white/10 hover:bg-white/20">
              Contact Us
            </Link>
          </div>
        </div>
        <img data-hero-photo="" src={consultation} width="1536" height="1024" fetchPriority="high"
          alt="A doctor listening to an older patient during a consultation"
          className="aspect-[3/2] w-full rounded-card border-2 border-white/75 object-cover shadow-xl lg:aspect-[1.35]" />
      </div>
    </section>
  )
}
