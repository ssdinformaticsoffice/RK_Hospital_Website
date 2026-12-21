import { useSections, assetUrl } from '../../HospitalSections'
import { useSettings } from '../../WebsiteSettings'
import { ArrowRight } from '../common/Icons'
import general from '../../assets/general.webp'
import neurology from '../../assets/neurology.webp'
import maternity from '../../assets/maternity.webp'
import surgery from '../../assets/surgery.webp'

const builtins = {'/builtins/general.webp':general,'/builtins/neurology.webp':neurology,'/builtins/maternity.webp':maternity,'/builtins/surgery.webp':surgery}
const defaults = [
  {
    name: 'General Medicine',
    image: general,
    summary: 'Consultations for everyday illnesses and ongoing care for chronic conditions.',
    details: 'Our physicians see patients with fever, cough and digestive problems, and provide follow-up care for diabetes and high blood pressure.',
  },
  {
    name: 'Neurology',
    image: neurology,
    summary: 'Specialist consultations for conditions affecting the brain, spine and nerves.',
    details: 'Consultations cover recurring headaches, seizures and nerve pain. Call the hospital to confirm the visiting specialist’s schedule.',
  },
  {
    name: 'Gynaecology',
    image: maternity,
    summary: 'Care for menstrual health, pregnancy and childbirth.',
    details: 'The team offers pregnancy check-ups, delivery care and consultations for menstrual irregularities and fertility concerns.',
  },
  {
    name: 'General Surgery',
    image: surgery,
    summary: 'Surgical consultations and care for patients who may need an operation.',
    details: 'Surgeons assess conditions such as hernias and gallstones and discuss options, including laparoscopic surgery when appropriate.',
  },
]

export default function Services() {
  const {shortName}=useSettings()
  const {services}=useSections()
  const departments=services===null ? defaults : services?.items
  if(!departments?.length)return null
  return (
    <section id="specialities" aria-labelledby="specialities-title" className="site-container mb-[clamp(2rem,4vw,4rem)] scroll-mt-5">
      <div className="mb-8 text-center">
        <span className="section-label">Our Departments</span>
        <h2 id="specialities-title" className="mt-3 font-extrabold">{services?.title || 'Our Specialities'}</h2>
        <p className="mt-3">{services?.description || ('Explore the care available at '+shortName+' in Akbarpur.')}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {departments.map(({ name, image, summary, details },i) => (
          <article key={i+name} className="flex flex-col rounded-card border border-line bg-white transition-shadow hover:shadow-md">
            <img src={services ? (builtins[image] || (image ? assetUrl(image) : general)) : image} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-t-card object-cover" />
            <div className="flex flex-1 flex-col p-4 xl:p-5">
              <h3>{name}</h3>
              <p className="mt-2 mb-3 text-sm leading-relaxed">{summary}</p>
              {details?.length > 0 && <details className="group mt-auto">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-brand [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Learn More</span>
                  <span className="hidden group-open:inline">Show Less</span>
                  <span className="sr-only"> about {name}</span>
                  <ArrowRight size={18} aria-hidden="true" className="group-open:-rotate-90" />
                </summary>
                <p className="border-t border-line pt-3 text-sm leading-relaxed whitespace-pre-line">{Array.isArray(details)?details.join("\n"):details}</p>
              </details>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
