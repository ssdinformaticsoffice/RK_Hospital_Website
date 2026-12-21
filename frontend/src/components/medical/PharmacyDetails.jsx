import { Clock3 } from 'lucide-react'
import { BadgeCheck, MapPin, UserRound } from '../common/Icons'

export default function PharmacyDetails({ pharmacy }) {
  const fields = [
    [BadgeCheck, 'Pharmacy licence number', pharmacy.licence],
    [UserRound, 'Registered pharmacist', pharmacy.pharmacist],
    [Clock3, 'Working hours', pharmacy.workingHours],
    [MapPin, 'Licensed premises', pharmacy.premises],
  ]
  return (
    <section aria-labelledby="pharmacy-heading" className="mb-5 rounded-card border border-line bg-white p-5 shadow-sm sm:p-7">
      <h2 id="pharmacy-heading" className="text-xl">Pharmacy details</h2>
      <dl className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {fields.map(([Icon, label, value]) => (
          <div key={label}>
            <dt className="flex items-center gap-2 font-semibold text-heading">
              <Icon size={19} className="shrink-0 text-brand" />{label}
            </dt>
            <dd className="mt-1 pl-7 text-sm wrap-anywhere">{value || 'Not yet published'}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

