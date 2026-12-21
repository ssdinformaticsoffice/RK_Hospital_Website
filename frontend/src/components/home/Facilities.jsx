import { useSections } from '../../HospitalSections'
import { useSettings } from '../../WebsiteSettings'
import { Ambulance, HeartHandshake, Microscope } from '../common/Icons'

const icons={Ambulance,HeartHandshake,Microscope}
const defaults = [
  {
    title: '24/7 Ambulance',
    icon: Ambulance,
    description: 'Ambulance service is available day and night. Call the hospital to request transport.',
  },
  {
    title: 'Ayushman Bharat',
    icon: HeartHandshake,
    description: 'Ask the hospital team about your eligibility and which treatments the scheme covers.',
  },
  {
    title: 'Diagnostic Services',
    icon: Microscope,
    description: 'Get an ECG or blood tests at the hospital and discuss your results with your doctor.',
  },
]

export default function Facilities() {
  const {shortName}=useSettings()
  const {facilities}=useSections()
  const cards=facilities===null?defaults:facilities?.items
  if(!cards?.length)return null
  return (
    <section aria-labelledby="facilities-title" className="site-container py-section">
      <div className="text-center">
        <span className="section-label">Why Choose {shortName}</span>
        <h2 id="facilities-title" className="mt-3 font-extrabold">{facilities?.title || ('Why Choose '+shortName)}</h2>
        <p className="mt-3">{facilities?.description || 'Support for patients and families in Akbarpur, from transport to testing.'}</p>
      </div>
      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {cards.map(({ title, icon, description }, index) => {
          const Icon=facilities ? icons[icon] || HeartHandshake : icon
          return (
          <li key={index+title} className="rounded-card border border-line bg-white p-5 transition-shadow hover:shadow-md xl:p-7">
            <div className="flex items-start justify-between" aria-hidden="true">
              <span className="grid size-13 place-items-center rounded-xl bg-mint/60 text-brand">
                <Icon size={30} strokeWidth={1.8} />
              </span>
              <span className="text-5xl font-extrabold text-navy/10">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
            <h3 className="mt-4">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed xl:text-base">{description}</p>
          </li>
        )})}
      </ul>
    </section>
  )
}
