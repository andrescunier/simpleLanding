import { useLang } from '../i18n'

const copy = {
  es: {
    eyebrow: 'La idea',
    title: 'Conectá tu ecosistema con todos los medios de América.',
    body: 'Coordiná tus operaciones desde ahí: stock, cobros, reservas y el análisis en vivo. Un negocio o varios.',
    ecosystem: 'Tu ecosistema',
    ecosystemNote: 'Lo que ya usás',
    systems: ['ERP', 'Tienda', 'Hotel', 'CRM'],
    operate: 'Coordina',
    operateNote: 'Stock, cobros, reservas y respuestas',
    live: 'Analiza en vivo',
    liveNote: 'El dato entra y la lectura sale al momento',
    media: 'Medios de América',
    mediaNote: 'Te conecta con todos',
    channels: ['WhatsApp', 'Instagram', 'Web', 'Mail', 'Marketplace'],
    many: 'Uno o varios negocios',
    manyNote: 'La misma coordinación',
    accounts: ['Negocio', 'Otro negocio', 'Uno más'],
  },
  en: {
    eyebrow: 'The idea',
    title: 'Connect your ecosystem with every channel in the Americas.',
    body: 'Coordinate your operations from there: stock, collections, bookings and live analysis. One business or several.',
    ecosystem: 'Your ecosystem',
    ecosystemNote: 'What you already use',
    systems: ['ERP', 'Store', 'Hotel', 'CRM'],
    operate: 'Coordinates',
    operateNote: 'Stock, collections, bookings and replies',
    live: 'Live analysis',
    liveNote: 'Data comes in and the reading comes out now',
    media: 'Media across the Americas',
    mediaNote: 'Connects you to all of them',
    channels: ['WhatsApp', 'Instagram', 'Web', 'Email', 'Marketplace'],
    many: 'One business or several',
    manyNote: 'The same coordination',
    accounts: ['Business', 'Another', 'One more'],
  },
}

function Lane({ kicker, title, note, items }) {
  return (
    <div className="fit-lane">
      <p className="fit-kicker">{kicker}</p>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="fit-note">{note}</p>
    </div>
  )
}

export default function FitMap() {
  const { lang } = useLang()
  const c = copy[lang] || copy.es
  return (
    <section className="fit-map section-v2" id="como-se-ve" aria-labelledby="fit-map-title">
      <div className="page-shell">
        <div className="section-heading-v2">
          <p className="eyebrow-v2">{c.eyebrow}</p>
          <h2 id="fit-map-title">{c.title}</h2>
          <p>{c.body}</p>
        </div>
        <div className="fit-board">
          <Lane kicker="01" title={c.ecosystem} note={c.ecosystemNote} items={c.systems} />
          <div className="fit-flow" aria-hidden="true"><span /></div>
          <div className="fit-core">
            <p className="fit-kicker">02</p>
            <p className="fit-brand">SIMPLE</p>
            <div className="fit-job">
              <strong>{c.operate}</strong>
              <span>{c.operateNote}</span>
            </div>
            <div className="fit-job is-live">
              <strong><i aria-hidden="true" />{c.live}</strong>
              <span>{c.liveNote}</span>
            </div>
          </div>
          <div className="fit-flow" aria-hidden="true"><span /></div>
          <Lane kicker="03" title={c.media} note={c.mediaNote} items={c.channels} />
          <div className="fit-many">
            <div>
              <p className="fit-kicker">04</p>
              <h3>{c.many}</h3>
              <p className="fit-note">{c.manyNote}</p>
            </div>
            <ul>
              {c.accounts.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
