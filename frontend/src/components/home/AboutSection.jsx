import { useSettings } from '../../WebsiteSettings'
import AmbulanceLight from '../common/AmbulanceLight'
import { CircleCheck } from '../common/Icons'
import ward from '../../assets/ward.webp'
import theatre from '../../assets/theatre.webp'

const facilities = ['ICU Support', 'Surgery', 'ECG & Blood Tests', 'Maternity Care']

export default function AboutSection() {
  const {name,shortName}=useSettings()
  return (
    <section aria-labelledby="about-title" className="site-container my-section grid items-center gap-6 rounded-card border border-line bg-surface p-4 sm:p-6 lg:grid-cols-[1.1fr_1fr] lg:gap-8 xl:p-4">
      <div>
        <h2 id="about-title" className="text-[clamp(1.6rem,3vw,2.5rem)] font-extrabold">
          Welcome to {shortName}
        </h2>
        <p className="mt-4 max-w-xl">
          At {name}, families can
          see a doctor, get diagnostic tests and receive specialist care in one place.
        </p>
        <ul className="mt-6 grid gap-y-4 text-sm font-semibold text-heading sm:grid-cols-2 xl:mt-9 xl:text-base">
          {facilities.map(name => (
            <li key={name} className="flex items-center gap-2 sm:even:border-l sm:even:border-line sm:even:pl-5">
              <CircleCheck size={22} fill="var(--color-brand)" strokeWidth={2.5} className="shrink-0 text-white" aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(7rem,1fr)] gap-2 sm:gap-3">
        <img src={ward} alt="Illustration of an ICU ward with bedside monitors" loading="lazy"
          className="h-full min-h-0 w-full rounded-xl object-cover" />
        <div className="flex flex-col items-center justify-center rounded-xl bg-navy px-1 py-4 text-center font-bold leading-tight text-white">
          <AmbulanceLight className="mt-2 w-14 sm:w-16" />
          <strong className="my-1 text-3xl font-extrabold text-accent sm:text-4xl">24/7</strong>
          <span className="text-sm sm:text-base">Ambulance<br />Service</span>
        </div>
        <img src={theatre} alt="Illustration of an operating theatre" loading="lazy"
          className="col-span-2 aspect-[3/1] w-full rounded-xl object-cover" />
      </div>
    </section>
  )
}
