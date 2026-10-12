import Reveal from './ui/Reveal'
import { useLang } from '../i18n'

export default function ConnectionMotion() {
  const { lang } = useLang()
  return <Reveal className="connection-motion" fade={false}>
    <svg viewBox="0 0 240 112" aria-hidden="true" focusable="false">
      {[24, 56, 88].map((y, i) => <g key={y}>
        <path className="connection-track" d={`M28 ${y} C88 ${y} 88 56 144 56`} />
        <path className="connection-packet" style={{ '--packet-index': i }} pathLength="100" d={`M28 ${y} C88 ${y} 88 56 144 56`} />
        <rect x="12" y={y - 10} width="20" height="20" rx="6" fill="#d4e4ca" stroke="#719963" />
      </g>)}
      <path className="connection-track" d="M166 56 H216" />
      <circle className="connection-hub" cx="155" cy="56" r="24" fill="#17392b" />
      <path d="M147 56 l6 6 11 -13" fill="none" stroke="#79e5b5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="220" cy="56" r="8" fill="#1ec98a" />
    </svg>
    <p>{lang === 'es' ? 'Muchos canales. Un solo lugar.' : 'Many channels. One place.'}</p>
  </Reveal>
}