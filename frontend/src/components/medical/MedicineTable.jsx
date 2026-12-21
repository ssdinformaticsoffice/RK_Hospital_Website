import { Pill, Tablets, FlaskRound, Package, Droplet, ChevronDown } from 'lucide-react'
import { price } from '../../services/medicineService'


const forms = {
  Tablets: [Tablets, 'bg-emerald-50 text-emerald-700'],
  Capsules: [Pill, 'bg-blue-50 text-blue-700'],
  Syrups: [FlaskRound, 'bg-amber-50 text-amber-700'],
  Creams: [Droplet, 'bg-violet-50 text-violet-700'],
}
const columns = 'md:grid-cols-[2fr_1fr_1fr_1fr_2rem] md:items-center md:gap-4'

export default function MedicineTable({ medicines }) {
  return (
    <div className="md:overflow-hidden md:rounded-2xl md:border md:border-line md:shadow-sm">
      <div aria-hidden="true" className={'hidden bg-navy px-6 py-4 text-xs font-semibold uppercase tracking-wider text-white md:grid ' + columns}>
        <span>Medicine</span><span>Stock</span><span className="text-right">Purchase price</span><span className="text-right">Selling price</span>
      </div>
      <ul className="grid gap-3 md:gap-0 md:divide-y md:divide-line">
        {medicines.map(item => {
          const [Icon, tone] = forms[item.category] || [Package, 'bg-surface text-navy']
          const known = Number.isInteger(item.stock) && item.stock >= 0
          const stockTone = !known ? 'bg-slate-100 text-slate-700' : item.stock ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
          return (
            <li key={item.id} className="min-w-0 rounded-2xl border border-line bg-white transition-colors hover:bg-slate-50 md:rounded-none md:border-0 md:not-last:border-b">
              <details className="group">
                <summary className={'grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-3 p-4 focus-visible:outline-offset-[-4px] md:px-6 [&::-webkit-details-marker]:hidden ' + columns}>
                  <span className="flex min-w-0 items-center gap-3">
                    {item.image ? <img src={item.image} alt="" loading="lazy" className="size-16 shrink-0 rounded-xl border border-line object-contain" /> :
                      <span className={'grid size-11 shrink-0 place-items-center rounded-xl ' + tone}><Icon size={23} /></span>}
                    <span className="wrap-anywhere">
                      <strong className="block text-heading">{item.name}</strong>
                      <span className="text-xs text-body">{[item.category,item.pack].filter(Boolean).join(' / ')}</span>
                    </span>
                  </span>
                  <span className={'col-span-2 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold md:col-span-1 ' + stockTone}>
                    <span className="size-1.5 rounded-full bg-current" /><span className="sr-only">Stock</span>
                    {known ? item.stock === 0 ? 'Out of stock' : item.stock + (item.stock === 1 ? ' pack' : ' packs') : 'Not listed'}
                  </span>
                  <span className="tabular-nums md:text-right">
                    <span className="block text-xs md:sr-only">Purchase price</span>{price(item.purchasePrice)}
                  </span>
                  <span className="text-right font-bold tabular-nums text-brand">
                    <span className="block text-xs font-normal text-body md:sr-only">Selling price</span>{price(item.sellingPrice)}
                  </span>
                  <span className="col-start-2 row-start-1 grid size-8 place-items-center justify-self-end rounded-full bg-surface text-navy group-open:bg-mint md:col-auto md:row-auto">
                    <span className="sr-only">View details</span><ChevronDown size={17} className="motion-safe:transition-transform group-open:rotate-180" />
                  </span>
                </summary>
                <div className="mx-4 border-t border-line py-4 text-sm md:mx-6">
                  {item.brand && <p><strong>Brand</strong> {item.brand}</p>}
                  {item.composition && <p><strong>Composition</strong> {item.composition}</p>}
                  <p className="mt-1">{item.description || 'No additional information published.'}</p>
                </div>
              </details>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

