import { useLang } from '../i18n'
import { demoContent } from '../demo/content'
import Portrait from './Portrait'
export default function HomeStaffPreview() {
  const { t, lang } = useLang()
  const c = demoContent[lang].staff
  const featured = t.home.staff.featured.map(id => t.actors.list.find(actor => actor.id === id)).filter(Boolean)
  return <section className="staff-v2 section-v2" id="equipo"><div className="page-shell">
    <div className="staff-heading-v2"><div className="section-heading-v2"><p className="eyebrow-v2">{c.eyebrow}</p><h2>{c.title}</h2><p>{c.body}</p></div><a className="text-link-v2" href="/staff">{c.more} ↗</a></div>
    <div className="staff-grid-v2">{featured.map(actor => <a href={`/actor/${actor.id}`} key={actor.id} className="staff-card-v2"><div className="staff-person-v2"><Portrait actor={actor} size={96} decorative /><div><h3>{actor.name.split(' · ')[0]}</h3><span>{c.role} ↗</span></div></div><p>{c.tasks[actor.id]}</p></a>)}</div>
  </div></section>
}