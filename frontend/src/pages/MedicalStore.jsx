import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, SearchX, ChevronRight } from 'lucide-react'
import PharmacyDetails from '../components/medical/PharmacyDetails'
import MedicineFilter from '../components/medical/MedicineFilter'
import MedicineTable from '../components/medical/MedicineTable'
import { getCatalogue, getPharmacy, filterMedicines } from '../services/medicineService'
import banner from '../assets/pharmacy.webp'

function useStoreData(load) {
  const [state, setState] = useState({ loading: true })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let controller
    function refresh() {
      controller?.abort()
      controller = new AbortController()
      const { signal } = controller
      setState(previous => previous.data ? previous : { loading: true })
      load(signal).then(data => {
        if (!signal.aborted) setState({ data })
      }).catch(() => {
        if (!signal.aborted) setState({ error: true })
      })
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      controller.abort()
      window.removeEventListener('focus', refresh)
    }
  }, [load, revision])
  return { ...state, retry: () => setRevision(n => n + 1) }
}

export default function MedicalStore() {
  const store = useStoreData(getCatalogue)
  const pharmacy = useStoreData(getPharmacy)
  const catalogue = store.data || { medicines: [] }
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [available, setAvailable] = useState(false)
  const [sort, setSort] = useState('')
  const published = catalogue.medicines
  const categories = [...new Set(published.map(item => item.category).filter(Boolean))].sort()
  const selectedCategory = categories.includes(category) ? category : ''
  const results = filterMedicines(published, query, selectedCategory).filter(item => !available || item.stock > 0)
  if (sort === 'name') results.sort((a,b) => a.name.localeCompare(b.name))
  if (sort === 'price') results.sort((a,b) => (a.sellingPrice ?? Infinity) - (b.sellingPrice ?? Infinity))

  function reset() {
    setQuery('')
    setCategory('')
    setAvailable(false)
    setSort('')
  }


  return (
    <main className="bg-surface pb-section">
      <header className="relative isolate overflow-hidden bg-[#02131f] text-white">
        <img src={banner} alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-right opacity-35 sm:opacity-100 lg:object-contain" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/80 to-transparent sm:via-navy/50" />
        <div className="site-container hero-rise pt-8 pb-16 sm:pt-11 sm:pb-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-200">
            <Link to="/" className="hover:underline">Home</Link><ChevronRight size={15} /> Medical Store
          </nav>
          <h1 className="mt-5 text-white">Medical <span className="text-emerald-300">Store</span></h1>
          <p className="mt-3 max-w-md text-sm text-slate-100 sm:w-1/2 sm:text-base">Check stock and compare purchase and selling prices per pack. For information only.</p>
          <p className="mt-5 flex items-center gap-2 text-xs"><Clock3 size={15} /> Last updated: {store.loading ? 'Loading...' : store.error ? 'Unavailable' : catalogue.updatedAt || 'Not yet published'}</p>
        </div>
      </header>
      <div className="site-container relative -mt-8">
        {pharmacy.data ? <PharmacyDetails pharmacy={pharmacy.data} /> :
          <div className="mb-5 rounded-card border border-line bg-white p-5" role="status">
            {pharmacy.error ? <>Pharmacy details unavailable. <button className="text-brand underline" onClick={pharmacy.retry}>Retry</button></> : 'Loading pharmacy details...'}
          </div>}
        {store.loading ? <p role="status">Loading medicines...</p> : store.error ?
          <div role="alert" className="rounded-card bg-white p-6 text-center">
            <p>Could not load medicines. Please try again.</p>
            <button className="btn mt-4" onClick={store.retry}>Retry</button>
          </div> : <>
        <MedicineFilter {...{query, setQuery, category: selectedCategory, setCategory, categories, available, setAvailable, reset}} />
        <section aria-labelledby="catalogue-title" className="my-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="catalogue-title" className="text-2xl">Medicine catalogue</h2>
              <p role="status" className="mt-1 text-sm">Showing {results.length} of {published.length} medicines</p>
            </div>
            <select aria-label="Sort medicines" value={sort} onChange={e => setSort(e.target.value)} className="rounded-xl border border-line bg-white p-3 text-sm font-medium text-navy">
              <option value="">Default order</option>
              <option value="name">Name A to Z</option>
              <option value="price">Lowest selling price</option>
            </select>
          </div>
          {results.length ? <MedicineTable medicines={results} /> : (
            <div className="rounded-2xl border border-line bg-white px-4 py-12 text-center">
              <SearchX className="mx-auto mb-3 text-brand" size={32} />
              {published.length ? <><p>No medicines match your filters.</p><button onClick={reset} className="btn mt-4">Clear filters</button></> :
                <><p>Medicine records have not been published yet.</p><Link to="/contact" className="mt-3 inline-block text-brand underline">Contact the hospital</Link></>}
            </div>
          )}
        </section>
        </>}
      </div>
    </main>
  )
}

