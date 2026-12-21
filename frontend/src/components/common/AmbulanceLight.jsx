export default function AmbulanceLight({ className = 'w-14' }) {
  return (
    <svg viewBox="0 0 64 48" className={className + ' shrink-0 overflow-visible'} aria-hidden="true">
      <g className="ambulance-beacon">
        <rect x="12" y="2" width="12" height="9" rx="3" fill="currentColor" />
        <path d="M15 5h6M18-3v-4M8 3 4 0" stroke="#ffe9e9" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="ambulance-beacon">
        <rect x="26" y="2" width="12" height="9" rx="3" fill="currentColor" />
        <path d="M29 5h6M32-3v-4M42 3l4-3" stroke="#e3faff" strokeWidth="2" strokeLinecap="round" />
      </g>
      <path fill="white" d="M4 15q0-3 3-3h33v6h10l10 12v9H4Z" />
      <path fill="var(--color-navy)" d="M44 22h5l6 8H44Z" />
      <path stroke="#e42946" strokeWidth="5" d="M22 17v15M14.5 24.5h15" />
      <g fill="white" stroke="var(--color-navy)" strokeWidth="3">
        <circle cx="16" cy="39" r="6" /><circle cx="49" cy="39" r="6" />
      </g>
    </svg>
  )
}
