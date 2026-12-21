import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../services/api'
import { useResource, timestamp } from './useResource'

const labels = { empty:'No active medicines',never_reviewed:'First review pending',current:'Review complete',
  due_today:'Review due today',due_tomorrow:'Review due tomorrow',overdue:'Review overdue' }

export default function WeeklyReviews() {
  const {data,loading,refresh} = useResource('/catalogue-reviews')
  const [stock,setStock] = useState(false)
  const [prices,setPrices] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const review=data?.weeklyReview
  async function confirm(event) {
    event.preventDefault()
    if(!stock || !prices || busy)return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api.post('/catalogue-reviews',{stockChecked:stock,pricesChecked:prices})
      setStock(false)
      setPrices(false)
      setNotice('Weekly review recorded.')
      refresh()
    } catch(e) {
      setError(e.response?.data?.error || 'Could not confirm the review. Check the review history before retrying.')
    } finally { setBusy(false) }
  }
  return <main className="wrap py-9">
    <div className="eyebrow">Medical store</div>
    <h1 className="mt-1 mb-6 text-3xl font-bold">Weekly reviews</h1>
    {notice && <p role="status" className="mb-4 text-emerald-200">{notice}</p>}
    {!data?loading:<div className="grid items-start gap-5 xl:grid-cols-2">
      <section className="panel">
        <h2 className={review.status==='overdue'?'text-rose-300':review.status==='current'?'text-emerald-300':'text-amber-200'}>
          {labels[review.status]}
        </h2>
        {review.lastReviewedAt && <div className="space-y-2 text-sm break-words">
          <p>Last confirmed {timestamp(review.lastReviewedAt)} by {review.reviewedBy}</p>
          <p>Next review due {new Date(review.dueDate).toLocaleDateString('en-IN',{dateStyle:'medium',timeZone:'Asia/Kolkata'})}
            {review.daysLeft<0 && ' ('+Math.abs(review.daysLeft)+' days overdue)'}</p>
        </div>}
        <Link className="my-5 inline-block font-semibold text-emerald-200 hover:underline" to="/medicines">Open medicine catalogue &rarr;</Link>
        {review.status!=='empty' && <form onSubmit={confirm}>
          <fieldset disabled={busy} className="space-y-5 border-t border-white/10 pt-5" onChange={()=>setNotice('')}>
            <p className="text-sm text-slate-300">Check the full catalogue and save any corrections before confirming. The next review will be due in seven days.</p>
            <label className="flex items-start gap-3"><input type="checkbox" className="size-5 shrink-0 accent-emerald-500" checked={stock} onChange={e=>setStock(e.target.checked)} required/>I verified all stock quantities.</label>
            <label className="flex items-start gap-3"><input type="checkbox" className="size-5 shrink-0 accent-emerald-500" checked={prices} onChange={e=>setPrices(e.target.checked)} required/>I verified purchase prices, selling prices and MRP.</label>
            {error && <p role="alert" className="text-rose-200">{error}</p>}
            <button className="primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!prices||!stock||busy}>{busy?'Saving...':'Confirm weekly review'}</button>
          </fieldset>
        </form>}
      </section>
      <section className="panel"><h2>Recent reviews</h2>
        {!data.items.length && <p>No reviews recorded yet.</p>}
        <ol className="divide-y divide-white/10">{data.items.map(row=><li key={row._id} className="py-3">
          <time dateTime={row.reviewedAt}>{timestamp(row.reviewedAt)}</time>
          <p className="mt-1 text-slate-300 text-sm break-all">{row.adminEmail}</p>
        </li>)}</ol>
      </section>
    </div>}
  </main>
}
