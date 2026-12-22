import { useSettings } from '../../WebsiteSettings'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Ambulance, HeartHandshake, MapPin, Menu, MessageCircle, Phone, X } from './Icons'

const links = [
  ['Home', '/'],
  ['About Us', '/about'],
  ['Gallery', '/gallery'],
  ['Medical Store', '/medical-store'],
  ['Contact Us', '/contact'],
]

export function HospitalLogo({ dark = false }) {
  const {name,shortName,logo}=useSettings()
  return (
    <Link to="/" className={'flex items-center gap-2 '+(dark?'max-w-full':'max-w-[52%] lg:max-w-[19%]')}>
      {logo ? <img src={logo} alt="" className="size-11 shrink-0 rounded-lg bg-white object-contain"/> : <svg viewBox="0 0 44 44" className="size-9 sm:size-11" aria-hidden="true">
        <path fill="#009c46" d="M3 18a4 4 0 0 1 4-4h7V7a4 4 0 0 1 4-4h8v11l-12 12H3Z" />
        <path fill="var(--color-accent)" d="M41 26a4 4 0 0 1-4 4h-7v7a4 4 0 0 1-4 4h-8V30l12-12h11Z" />
      </svg>}
      <span className={'wrap-anywhere text-lg leading-tight font-extrabold tracking-tight sm:text-xl ' + (dark ? 'text-white' : 'text-heading')}>
        {shortName}
        <span className={'block text-xs font-semibold tracking-normal sm:text-sm ' + (dark ? 'text-mint' : 'text-brand')}>{name.slice(shortName.length)}</span>
      </span>
    </Link>
  )
}

export default function Navbar() {
  const {phone,whatsapp,address}=useSettings()
  const call='tel:+91'+phone
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const location = useLocation()

  useEffect(() => { setOpen(false) }, [location])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [])

  return (
    <>
      <div className="bg-navy text-xs font-medium text-white sm:text-sm">
        <div className="site-container flex min-h-10 items-center gap-4">
          <span className="flex items-center gap-2"><Ambulance size={19} />24/7 Ambulance</span>
          <span className="hidden items-center gap-2 border-l border-white/30 pl-4 sm:flex">
            <HeartHandshake size={18} />Ayushman Bharat Available
          </span>
          <span className="hidden items-center gap-2 border-l border-white/30 pl-4 lg:flex">
            <MapPin size={17} /><span className="max-w-72 truncate" title={address}>{address}</span>
          </span>
          <a href={call} className="ml-auto flex items-center gap-2 py-2 font-bold hover:underline">
            <Phone size={16} className="text-green-400" />{phone}
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-30 shadow-sm border-b border-line bg-white" onKeyDown={event => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}>
        <div className="site-container flex min-h-18 flex-wrap items-center justify-between gap-x-2 lg:min-h-21">
          <HospitalLogo />
          <div className="flex items-center gap-2 lg:order-last">
            <a href={'https://wa.me/91' + whatsapp} target="_blank" rel="noopener noreferrer"
              aria-label="WhatsApp" className="btn btn-green rounded-xl px-3 text-sm">
              <MessageCircle size={18} /><span className="hidden sm:inline">WhatsApp</span>
            </a>
            <a href={call} className="btn hidden rounded-xl px-4 text-sm sm:inline-flex">
              <Phone size={16} />Call Now
            </a>
            <button type="button" ref={toggle} aria-expanded={open} aria-controls="main-navigation"
              aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}
              className="grid size-11 cursor-pointer place-items-center rounded-xl bg-navy text-white lg:hidden">
              {open ? <X /> : <Menu />}
            </button>
          </div>
          <nav id="main-navigation" aria-label="Main" className={
            (open ? 'flex' : 'hidden') + ' absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-6rem)] flex-col overflow-y-auto border-t border-line bg-white px-5 py-2 shadow-lg lg:static lg:z-auto lg:max-h-none lg:w-auto lg:flex lg:flex-row lg:gap-5 lg:overflow-visible lg:border-0 lg:bg-transparent lg:px-0 lg:shadow-none xl:gap-8'
          }>
            {links.map(([label, path]) => (
              <NavLink key={path} to={path} onClick={() => setOpen(false)}
                className="border-b-2 border-transparent py-3 text-sm font-semibold text-heading hover:text-brand aria-[current=page]:border-brand aria-[current=page]:text-brand xl:text-base">
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
    </>
  )
}
