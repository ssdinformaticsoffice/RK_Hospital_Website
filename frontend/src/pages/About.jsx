import { useSettings } from '../WebsiteSettings'
import AmbulanceLight from '../components/common/AmbulanceLight'
import { Link } from 'react-router-dom'
import { ArrowRight, Eye, HeartPulse, Hospital, Microscope, Phone, Target } from '../components/common/Icons'
import PageBanner from '../components/common/PageBanner'
import ward from '../assets/ward.webp'
import theatre from '../assets/theatre.webp'
import surgery from '../assets/surgery.webp'
import consultation from '../assets/consultation.webp'

const facilities = [
  [HeartPulse, 'Critical care', 'ICU beds, oxygen support and ventilator facilities.'],
  [Microscope, 'Diagnostic tests', 'ECG and blood testing are available at the hospital.'],
  [Hospital, 'Surgery and maternity', 'Facilities for laparoscopic procedures, deliveries and surgical care.'],
]

export default function About() {
  const {name,shortName,phone,address}=useSettings()

  return (
    <main>
      <PageBanner page="About Us" title="About" accent={shortName} image={surgery}>
        <p>Medical, surgical and maternity care at {address}.</p>
        <Link to="/#doctors" className="btn btn-primary mt-5 text-sm">Meet our doctors <ArrowRight size={17} /></Link>
      </PageBanner>

      <section className="site-container grid items-center gap-8 py-section lg:grid-cols-2 lg:gap-16">
        <div className="grid grid-cols-[1.5fr_1fr] grid-rows-2 gap-3">
          <img src={consultation} alt="Illustration of a patient speaking with a doctor"
            className="row-span-2 h-full w-full rounded-2xl object-cover object-[35%_center]" />
          <img loading="lazy" decoding="async" src={ward} alt="Illustrative ICU ward" className="aspect-[4/3] w-full rounded-2xl object-cover" />
          <img loading="lazy" decoding="async" src={theatre} alt="Illustrative operating theatre" className="aspect-[4/3] w-full rounded-2xl object-cover" />
        </div>
        <div>
          <span className="section-label">Our Hospital</span>
          <h2 className="mt-4">Care for families in Akbarpur</h2>
          <p className="mt-5">{name} serves families in Akbarpur and nearby communities. Patients can visit the outpatient department for everyday health concerns or consult specialists in neurology, gynaecology and surgery.</p>
          <p className="mt-4">Before you visit, call us to check when a specialist is available or ask about treatment under Ayushman Bharat.</p>
          <Link to="/gallery" className="mt-5 inline-flex items-center gap-2 py-2 font-semibold text-brand hover:underline">
            Explore the gallery <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <div className="bg-surface py-section">
        <div className="site-container grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-9">
            <Target className="text-brand" size={32} />
            <h2 className="mt-4 text-2xl">Our Mission</h2>
            <p className="mt-3">To listen to each patient, explain treatment options clearly and help families understand the next steps in their care.</p>
          </section>
          <section className="rounded-2xl bg-linear-to-br from-navy to-teal-900 p-6 text-white sm:p-9">
            <Eye className="text-accent" size={32} />
            <h2 className="mt-4 text-2xl text-white">Our Vision</h2>
            <p className="mt-3">To make specialist care more accessible in Ambedkar Nagar so fewer families need to travel far for consultations and treatment.</p>
          </section>
        </div>
      </div>

      <section className="site-container py-section">
        <h2 className="text-center">Hospital Facilities</h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {facilities.map(([Icon, title, description]) => (
            <li key={title} className="rounded-2xl border border-line p-6 hover:border-emerald-300 hover:shadow-sm">
              <Icon size={48} className="rounded-xl bg-mint p-2.5 text-brand" aria-hidden="true" />
              <h3 className="mt-4">{title}</h3>
              <p className="mt-2">{description}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy p-7 text-white">
          <p className="flex items-center gap-4 text-lg font-bold sm:text-xl">
            <AmbulanceLight />
            24/7 ambulance service
          </p>
          <a className="btn btn-primary" href={'tel:+91' + phone}><Phone size={18} />Call {phone}</a>
        </div>
      </section>
    </main>
  )
}
