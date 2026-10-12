import { useLang } from '../i18n'
import OperationVisual from './OperationVisual'

const covers = { retail: ['skate', 'Retail / ecommerce'], holding: ['diap', 'B2B / ecommerce'], hoteleria: ['hotel', 'Hotel / reservas'] }
export default function CaseCover({ kind }) {
  const { lang } = useLang()
  const cover = covers[kind]
  if (!cover) return <OperationVisual kind={kind} compact />
  return <div className={`case-cover case-cover-${kind}`}>
    <div className="case-cover-label"><span>{cover[1]}</span><span>{lang === 'es' ? 'Captura de producto' : 'Product screenshot'}</span></div>
    <div className="case-cover-screen"><div className="case-cover-chrome" aria-hidden="true"><i /><i /><i /></div><img src={`/screens/${cover[0]}.webp`} alt={lang === 'es' ? `Vista del producto: ${cover[1]}` : `Product view: ${cover[1]}`} width="1280" height="720" loading="lazy" decoding="async" /></div>
  </div>
}