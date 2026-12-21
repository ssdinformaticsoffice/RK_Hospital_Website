import { useSettings } from '../../WebsiteSettings'
export default function Loader() {
  const {shortName}=useSettings()
  return (
    <div className="rk-loader" role="status">
      <span aria-hidden="true" />
      {shortName}
      <small>Loading…</small>
    </div>
  )
}
