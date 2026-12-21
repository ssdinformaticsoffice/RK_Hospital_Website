import { useSettings } from '../WebsiteSettings'
import { useState } from 'react'
import PageBanner from '../components/common/PageBanner'
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from '../components/common/Icons'
import reception from '../assets/reception.webp'
import { submitEnquiry } from '../services/enquiryService'

const field = 'mt-1.5 block w-full rounded-xl border border-line bg-surface focus:bg-white focus:border-brand px-4 py-3 text-base font-normal text-heading'

function EnquiryForm() {
  const {shortName,whatsapp}=useSettings()
  const [status, setStatus] = useState('')

  const [sending, setSending] = useState(false)

  async function openEnquiry(event) {
    event.preventDefault()
    if (sending) return
    const element = event.currentTarget
    const form = new FormData(element)
    const name = form.get('name').trim()
    const message = form.get('message').trim()
    if (!name || !message) {
      setStatus('Please enter your name and a question.')
      return
    }
    const draft = [
      'Hello '+shortName+', my name is ' + name + '.',
      message,
      'Phone: ' + form.get('phone'),
      form.get('email') && 'Email: ' + form.get('email'),
    ].filter(Boolean).join('\n')
    if (event.nativeEvent.submitter?.value === 'whatsapp') {
      window.open('https://wa.me/91' + whatsapp + '?text=' + encodeURIComponent(draft), '_blank', 'noopener,noreferrer')
      setStatus('Review and send your enquiry in WhatsApp.')
    } else {
      setSending(true)
      setStatus('')
      try {
        await submitEnquiry({ name, message, phone: form.get('phone'), email: form.get('email') })
        element.reset()
        setStatus('Thank you. Your enquiry has been received.')
      } catch (error) {
        setStatus(error.response?.status === 429 ? 'Too many attempts. Please try again later.'
          : error.response?.status === 400 ? 'Please check your contact details and message.'
          : 'We could not confirm delivery. Please call the hospital or try again later.')
      } finally {
        setSending(false)
      }
    }
  }

  return (
    <form onSubmit={openEnquiry} onChange={() => setStatus('')} method="post"
      className="min-w-0 rounded-3xl border border-line bg-white p-5 text-sm font-semibold shadow-[0_18px_50px_#1034490d] sm:p-9">
      <span className="section-label">General enquiries</span>
      <h2 className="mt-4 text-2xl sm:text-3xl">Send an enquiry</h2>
      <p className="mt-2 mb-6 font-normal">Send Enquiry saves your message and contact details with the hospital. The WhatsApp option opens a separate draft. Leave out personal health information.</p>
      <fieldset disabled={sending} className="grid min-w-0 gap-5 sm:grid-cols-2 [&>label]:min-w-0">
        <label>Full name
          <input className={field} name="name" placeholder="Your name" autoComplete="name" required maxLength={100} />
        </label>
        <label>Mobile number
          <input className={field} name="phone" type="tel" inputMode="tel" autoComplete="tel"
            placeholder="10-digit number" pattern="(?:[+]91 ?)?[6-9][0-9]{9}" title="Enter 10 digits, optionally preceded by +91" required />
        </label>
        <label className="sm:col-span-2">Email (optional)
          <input className={field} name="email" type="email" autoComplete="email" maxLength={254} />
        </label>
        <label className="sm:col-span-2">Message
          <textarea className={field} name="message" rows={4} required maxLength={1000}
            placeholder="Which days is the neurology specialist available?" />
        </label>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <button className="btn btn-primary" type="submit" value="enquiry"><Mail size={17} />{sending ? 'Sending...' : 'Send Enquiry'}</button>
          <button className="btn btn-green" type="submit" value="whatsapp">
            <MessageCircle size={18} />Enquiry via WhatsApp
          </button>
        </div>
      </fieldset>
      <p role="status" className="mt-3 empty:mt-0">{status}</p>
    </form>
  )
}

export default function Contact() {
  const {name,shortName,phone,address,email,mapUrl}=useSettings()

  return (
    <main className="bg-surface pb-section">
      <PageBanner page="Contact Us" title="Contact" accent="Us" image={reception}>
        <p>Check consultation timings, ask about services or plan your visit to {shortName}.</p>
      </PageBanner>
      <div className="site-container relative -mt-5 grid items-start gap-6 lg:grid-cols-[1fr_1.3fr] lg:gap-9">
        <section aria-label="Hospital contact information" className="grid min-w-0 gap-5">
          <div className="rounded-3xl border border-white/20 bg-linear-to-br from-navy to-teal-900 p-6 text-white shadow-lg sm:p-8">
            <h2 className="flex items-center gap-3 text-lg text-white"><Phone className="text-emerald-300" /> Call the hospital</h2>
            <a className="my-4 inline-block text-3xl font-bold tracking-tight hover:underline sm:text-4xl" href={'tel:+91' + phone}>{phone}</a>
            <p className="text-sm text-slate-100">For 24/7 ambulance assistance, call directly.</p>
          </div>
          <div className="divide-y divide-line rounded-3xl border border-line bg-white px-6 shadow-sm sm:px-8">
            <div className="py-7">
              <h2 className="flex items-center gap-3 text-xl"><MapPin className="text-brand" /> Visit us</h2>
              <address className="mt-4 not-italic"><strong>{name}</strong><br />{address}</address>
              <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-brand hover:underline">
                Open in Google Maps <ArrowUpRight size={18} />
              </a>
            </div>
            {email && <div className="py-7">
              <h2 className="flex items-center gap-3 text-xl"><Mail className="text-brand" /> Email us</h2>
              <a className="mt-3 inline-block wrap-anywhere text-brand hover:underline" href={'mailto:' + email}>{email}</a>
            </div>}
          </div>
        </section>
        <EnquiryForm />
      </div>
    </main>
  )
}
