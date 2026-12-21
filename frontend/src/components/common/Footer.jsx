import { useSections } from '../../HospitalSections'
import { useSettings } from '../../WebsiteSettings'
import { useRef } from 'react'
import { Check, ChevronRight, Mail, MapPin, MessageCircle, Phone } from './Icons'
import { HospitalLogo } from './Navbar'

const shortcuts = [
  ['Home', '/#root'],
  ['About Us', '/about'],
  ['Our Doctors', '/#doctors'],
  ['Gallery', '/gallery'],
  ['Contact Us', '/contact'],
]

function PolicyLink({ title }) {
  const dialog = useRef(null)
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}
        className="cursor-pointer py-2 hover:text-green-300 hover:underline">{title}</button>
      <dialog ref={dialog} aria-label={title} className="m-auto w-[min(90vw,28rem)] rounded-card p-6 text-body backdrop:bg-black/60">
        <h2 className="text-xl">{title}</h2>
        <p className="my-4">This document has not been published yet. Please contact the hospital with any questions.</p>
        <form method="dialog"><button className="btn">Close</button></form>
      </dialog>
    </>
  )
}

export default function Footer() {
  const {services:section,doctors}=useSections()
  const services=section===null?['General Medicine','Neurology','Gynaecology','General Surgery','ICU Support']:section?.items.map(item=>item.name) || []
  const settings=useSettings()
  const {name,address,email,mapUrl,phone,whatsapp}=settings
  return (
    <footer className="border-t-4 border-green-500 bg-navy text-sm text-slate-200">
      <div className="site-container grid gap-y-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.9fr_1.2fr] lg:divide-x lg:divide-white/20">
        <div className="sm:pr-6">
          <HospitalLogo dark />
          <p className="mt-4 max-w-xs leading-relaxed">
            Medical, surgical and maternity care for families in Akbarpur and across Ambedkar Nagar.
          </p>
        </div>
        <div className="lg:px-6">
          <h2 className="mb-3 text-lg text-white">{services.length?'Our Services':''}</h2>
          <ul className="space-y-2">
            {services.map((name,i) => (
              <li key={i+name} className="flex items-center gap-2">
                <Check size={16} className="text-green-400" aria-hidden="true" />{name}
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer" className="lg:px-6">
          <h2 className="mb-2 text-lg text-white">Quick Links</h2>
          {shortcuts.filter(([,href])=>href!=='/#doctors' || !doctors || doctors.items.length).map(([label, href]) => (
            <Link key={label} to={href} className="flex w-fit items-center gap-1 py-1 hover:text-green-300 hover:underline">
              <ChevronRight size={15} aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        <div id="hospital-contact" className="lg:pl-6">
          <h2 className="mb-3 text-lg text-white">Contact Us</h2>
          <address className="not-italic">
            <a href={mapUrl}
              target="_blank" rel="noopener noreferrer" className="flex gap-3 leading-relaxed hover:underline">
              <MapPin size={19} className="mt-1 shrink-0 text-green-400" aria-hidden="true" />{address}
            </a>

             {email && (
              <a href={'mailto:' + email} className="flex items-center gap-4 py-2 hover:underline">
                <Mail size={18} className="text-green-400" />
                <span className="wrap-anywhere">{email}</span>
              </a>
            )}
            <a href={'tel:+91' + phone} className="mt-3 flex w-fit items-center gap-3 py-2 text-lg font-bold text-white hover:underline">
              <Phone size={18} className="text-green-400" aria-hidden="true" />{phone}
            </a>
            
          </address>
          <div className="mt-3 flex flex-wrap gap-3">
            {['Facebook','Instagram','YouTube','LinkedIn'].map(label=>{
              const href=settings[label.toLowerCase()]
              return href && <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-200 hover:underline">{label}</a>
            })}
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 pr-16 text-xs leading-relaxed">
          <p>&copy; {new Date().getFullYear()} {name}. All rights reserved.</p>
          <p>
            Designed by{' '}
            <a href="https://ssdinformatics.com" target="_blank" rel="noopener noreferrer"
              className="font-semibold text-white hover:text-green-300 hover:underline">
              SSD Informatics Pvt. Ltd.
            </a>
          </p>
          <div className="flex items-center gap-2 text-white sm:gap-4">
            <PolicyLink title="Privacy Policy" />
            <span aria-hidden="true" className="text-white/60">|</span>
            <PolicyLink title="Terms &amp; Conditions" />
          </div>
        </div>
      </div>
      <a href={'https://wa.me/91' + whatsapp} target="_blank" rel="noopener noreferrer"
        aria-label={'Chat with '+name+' on WhatsApp'}
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 grid size-13 place-items-center rounded-full bg-[#00a64f] text-white shadow-lg ring-2 ring-white hover:bg-brand motion-safe:transition-transform motion-safe:hover:scale-105">
        <MessageCircle size={32} />
      </a>
    </footer>
  )
}
import { Link } from 'react-router-dom'
