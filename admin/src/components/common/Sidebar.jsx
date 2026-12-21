import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Inbox, Pill, Tags, ClipboardCheck, Stethoscope, Images, X, Store, Hospital, KeyRound, Settings, HeartPulse, Ambulance } from 'lucide-react'
import Brand from './Brand'

export const sections = [
  { path:'enquiries', label:'Enquiries', icon:Inbox, group:'Overview', columns:['name','phone','status'] },
  { path:'medicines', label:'Medicines', icon:Pill, group:'Medical store', columns:['name','category','stock','status'] },
  { path:'categories', label:'Categories', icon:Tags, group:'Medical store', columns:['name','visible','order'] },
  { path:'pharmacy', label:'Pharmacy details', icon:Store, group:'Medical store' },
  { path:'catalogue-reviews', label:'Weekly reviews', icon:ClipboardCheck, group:'Medical store', columns:['reviewedAt','adminEmail'] },
  { path:'services', label:'Services', icon:HeartPulse, group:'Hospital' },
  { path:'facilities', label:'Facilities', icon:Ambulance, group:'Hospital' },
  { path:'doctors', label:'Doctors', icon:Stethoscope, group:'Hospital', columns:['name','speciality','visible'] },
  { path:'gallery', label:'Gallery', icon:Images, group:'Hospital', columns:['title','category','visible'] },
  { path:'settings', label:'Website settings', icon:Settings, group:'Hospital' },
  { path:'change-password', label:'Change password', icon:KeyRound, group:'Account' },
]
const links = [{path:'dashboard',label:'Dashboard',icon:LayoutDashboard,group:'Overview'}, ...sections]

export default function Sidebar({compact=false,close}) {
  return <div className="min-h-full bg-[#103449] text-white">
    <div className="flex items-center justify-between h-24 px-5 border-b border-white/10">
      {compact ? <Hospital size={32} className="mx-auto text-emerald-300" aria-label="RK Hospital"/> : <Brand/>}
      {close && <button onClick={close} aria-label="Close menu" className="p-2"><X/></button>}
    </div>
    <nav aria-label="Admin navigation" className="px-3 pb-6">
      {links.map(({path,label,icon:Icon,group},i)=><div key={path}>
        {links[i-1]?.group !== group && (compact ? <div className="my-4 border-t border-white/10"/> :
          <p className="px-4 pt-7 pb-2 text-[11px] uppercase tracking-widest font-bold text-slate-400">{group}</p>)}
        <NavLink to={'/'+path} onClick={close} title={label} aria-label={label}
          className={({isActive})=>'my-1 flex items-center gap-3 rounded-xl py-3 text-sm font-semibold transition-colors '+
            (compact?'justify-center ':'px-4 ')+(isActive?'bg-emerald-700 text-white':'text-slate-200 hover:bg-white/10')}>
          <Icon size={20}/>{!compact && label}
        </NavLink>
      </div>)}
    </nav>
  </div>
}
