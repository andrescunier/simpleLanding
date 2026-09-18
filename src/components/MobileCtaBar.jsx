import { useLang } from '../i18n'
import Button from './ui/Button'

export default function MobileCtaBar({ hidden = false }) {
  const { lang } = useLang()
  if (hidden) return null

  const isEs = lang === 'es'

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-white/10 bg-[#10131a]/92 backdrop-blur-xl p-3">
      <div className="grid grid-cols-2 gap-2 max-w-[520px] mx-auto">
        <Button href="/casos" variant="outline" size="sm" className="w-full">
          {isEs ? 'Ver casos' : 'See cases'}
        </Button>
        <Button href="/contacto" variant="pill" size="sm" className="w-full">
          {isEs ? 'Solicitar reunión' : 'Request a meeting'}
        </Button>
      </div>
    </div>
  )
}
