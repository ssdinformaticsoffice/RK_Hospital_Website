import { useSections, assetUrl } from '../../HospitalSections'
import { Stethoscope } from 'lucide-react'

export default function Doctors() {
  const {doctors}=useSections()
  if(!doctors?.items.length)return null
  return (
    <section id="doctors" aria-labelledby="doctors-title" className="bg-surface pt-[clamp(2rem,4vw,2rem)] pb-section text-center">
      <div className="site-container">
        <span className="section-label">Our Doctors</span>
        <h2 id="doctors-title" className="mt-3 font-extrabold">Meet Our Doctors</h2>
        <p className="mt-3">Contact the hospital to confirm consultation days and timings.</p>
        <ul className="mx-auto mt-8 grid max-w-sm gap-5 md:max-w-6xl md:grid-cols-3">
          {doctors.items.map(({ _id, name, speciality, qualification, opdTimings, photo }) => (
            <li key={_id} className="overflow-hidden rounded-card border border-line bg-white transition-shadow hover:shadow-md">
              <div className="relative aspect-[5/4] overflow-hidden">
                {photo?<img src={assetUrl(photo)} alt="" loading="lazy" className="size-full object-cover object-top"/>:
                  <div className="grid size-full place-items-center bg-mint/60 text-brand"><Stethoscope size={56}/></div>}
              </div>
              <h3 className="mt-4 px-2">{name}</h3>
              <p className="mt-1 mb-4 text-sm font-medium">{speciality}</p>
              {qualification && <p className="mb-2 px-4 text-sm wrap-anywhere">{qualification}</p>}
              {opdTimings && <p className="mx-4 mb-5 rounded-xl bg-surface p-3 text-sm whitespace-pre-line wrap-anywhere"><strong>OPD </strong>{opdTimings}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
