import { Search, RotateCcw } from 'lucide-react'

export default function MedicineFilter({ query, setQuery, category, setCategory, categories, available, setAvailable, reset }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_10px_35px_#1034490d] sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex min-w-0 grow basis-80 items-center gap-3 rounded-xl border border-line bg-surface px-4 focus-within:border-brand">
          <Search size={21} className="shrink-0 text-brand" />
          <input type="search" aria-label="Search medicines" placeholder="Name, brand or composition" value={query}
            onChange={e => setQuery(e.target.value)} className="h-13 min-w-0 flex-1 focus-visible:outline-none focus-visible:shadow-none" />
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-heading">
          <input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} className="size-4 accent-brand" />In stock only
        </label>
        <button onClick={reset} className="ml-auto flex cursor-pointer items-center gap-2 py-2 text-sm font-semibold text-brand hover:underline"><RotateCcw size={15} />Reset</button>
      </div>
      <div role="group" aria-label="Medicine categories" className="mt-4 flex flex-wrap gap-2">
        {['', ...categories].map(name => (
          <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}
            className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm font-medium text-navy hover:border-brand aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white">
            {name || 'All medicines'}
          </button>
        ))}
      </div>
    </div>
  )
}
