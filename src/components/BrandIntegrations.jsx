import { useLang } from '../i18n'
import BrandLogo from './BrandLogo'

export default function BrandIntegrations({ compact = false }) {
  const { lang } = useLang()
  return <div className={`brand-integrations ${compact ? 'is-compact' : ''}`}>
    <ul className="brand-logo-grid" aria-label={lang === 'es' ? 'Marcas de sistemas y canales' : 'Systems and channels'}>
      <li className="brand-tango"><img src="/brands/tango.svg" alt="Tango" width="168" height="48" loading="lazy" /></li>
      <li><img src="/brands/xubio.svg" alt="Xubio" width="123" height="36" loading="lazy" /></li>
      <li><img src="/brands/whatsapp.svg" alt="WhatsApp" width="44" height="44" loading="lazy" /></li>
      <li className="brand-simple"><BrandLogo size="sm" /><span>SimpleDash</span></li>
    </ul>
    {!compact && <p className="brand-disclosure">{lang === 'es' ? 'Sistemas y canales de integración. Compatibilidad y alcance a confirmar; las marcas no implican asociación ni aval.' : 'Integration systems and channels. Compatibility and scope must be confirmed; brands do not imply partnership or endorsement.'}</p>}
  </div>
}