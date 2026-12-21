import * as Lucide from 'lucide-react'

function animated(Icon) {
  return function AnimatedIcon({ size = 24, className = '', ...props }) {
    return (
      <span aria-hidden="true" style={{ '--icon-size': size + 'px' }}
        className={'rk-icon ' + className} data-motion="pop">
        <Icon {...props} size="100%" />
      </span>
    )
  }
}

export const Ambulance = animated(Lucide.Ambulance)
export const MapPin = animated(Lucide.MapPin)
export const Mail = animated(Lucide.Mail)
export function MessageCircle({ size = 24 }) {
  return (
    <span aria-hidden="true" className="rk-icon" data-motion="whatsapp" style={{ '--icon-size': size + 'px' }}>
      <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none">
        <path stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"
          d="M3 21l1.4-5A9.3 9.3 0 1 1 8 19.8Z" />
        <path fill="currentColor" d="M8 6.9c.4-.3 1.3-.3 1.5.1l1.1 2.5c.2.5-.6 1.1-1 1.6.7 1.5 2 2.5 3.5 3.1l1.2-1.4c.2-.2.5-.2.8-.1l2.4 1.2c.3.2.2 1.4-.3 2-1 1.3-2.5 1.3-4.7.4-2.8-1.2-5.5-4.2-5.7-6.5A3.4 3.4 0 0 1 8 6.9Z" />
      </svg>
    </span>
  )
}
export const HeartHandshake = animated(Lucide.HeartHandshake)
export const HeartPulse = animated(Lucide.HeartPulse)
export const Check = animated(Lucide.Check)
export const CircleCheck = animated(Lucide.CircleCheck)
export const BadgeCheck = animated(Lucide.BadgeCheck)
export const UserRound = animated(Lucide.UserRound)
export const Search = animated(Lucide.Search)
export const ClipboardList = animated(Lucide.ClipboardList)
export const Eye = animated(Lucide.Eye)
// Original local SVGs. Each path animates independently without a player or CDN.
function localIcon(motion, paths) {
  return function LocalIcon({ size = 24, className = '', strokeWidth = 2 }) {
    return (
      <span aria-hidden="true" style={{ '--icon-size': size + 'px' }}
        className={'rk-icon ' + className} data-motion={motion}>
        <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
          {paths.map((d, i) => <path key={d} d={d} pathLength="1" style={{ '--part': i }} />)}
        </svg>
      </span>
    )
  }
}

export const Phone = localIcon('ring', [
  'M4 3h3l2.5 5-2.2 2.3a15 15 0 0 0 6.4 6.4l2.3-2.2 5 2.5v3a2 2 0 0 1-2.2 2A19 19 0 0 1 2 5.2 2 2 0 0 1 4 3Z',
  'M14 7a4 4 0 0 1 3 3', 'M14 2.5a9 9 0 0 1 7.5 7.5',
])
export const ArrowRight = localIcon('forward', ['M3 12h17', 'm13 5 7 7-7 7'])
export const ArrowUpRight = localIcon('diagonal', ['M5 19 19 5', 'M7 5h12v12'])
export const ChevronRight = localIcon('forward', ['m9 5 7 7-7 7'])
export const ChevronLeft = localIcon('back', ['m15 5-7 7 7 7'])
export const Copy = localIcon('copy', ['M6 16H3V3h13v3', 'M8 8h13v13H8Z'])
export const Hospital = localIcon('hospital', [
  'M2 21h20M5 21V3h14v18M9 21v-6h6v6', 'M12 6v6M9 9h6',
])
export const Microscope = localIcon('scope', [
  'M4 21h16M14 21a7 7 0 0 0 1-13M4 17h8', 'm10 3 5 2-4 9-5-2zM13 4l1-2',
])
export const Target = localIcon('target', [
  'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5', 'm12 12 9-9M17 3v4h4',
])
export const Menu = localIcon('menu', ['M3 5h18', 'M3 12h14', 'M3 19h18'])
export const X = localIcon('close', ['M5 5l14 14', 'M19 5 5 19'])
