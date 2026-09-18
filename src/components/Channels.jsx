import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Button from './ui/Button'
import { Avatar } from './Actors'

const ICONS = {
  whatsapp: {
    bg: 'bg-[#e9f9ef] text-[#1f9d55]',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.1.6 2.8.5.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3z" />
      </svg>
    ),
  },
  instagram: {
    bg: 'bg-[#fdecf3] text-[#c2185b]',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  messenger: {
    bg: 'bg-[#e8f0ff] text-[#1d6fe0]',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12 2.5C6.7 2.5 2.5 6.4 2.5 11.4c0 2.8 1.4 5.3 3.6 7v3.1l3.3-1.8c.8.2 1.7.3 2.6.3 5.3 0 9.5-3.9 9.5-8.7S17.3 2.5 12 2.5zm1 11.7l-2.4-2.6-4.7 2.6 5.2-5.5 2.5 2.6 4.6-2.6-5.2 5.5z" />
      </svg>
    ),
  },
  email: {
    bg: 'bg-[#fff1e6] text-[#c2410c]',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M3.5 7l8.5 6 8.5-6" />
      </svg>
    ),
  },
  web: {
    bg: 'bg-[#eef2ff] text-[#4338ca]',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
        <path d="M4 6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-4 3v-3H7a3 3 0 0 1-3-3V6z" />
        <path d="M8 9h8M8 12h5" strokeLinecap="round" />
      </svg>
    ),
  },
  store: {
    bg: 'bg-[#f1f5f9] text-[#334155]',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
        <path d="M3 9l1.5-4h15L21 9M3 9h18v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9z" strokeLinejoin="round" />
        <path d="M5 14v6h14v-6" strokeLinejoin="round" />
      </svg>
    ),
  },
  marketplace: {
    bg: 'bg-[#fff8db] text-[#a16207]',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden>
        <path d="M6 8h12l1 12H5L6 8z" strokeLinejoin="round" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    ),
  },
  telegram: {
    bg: 'bg-[#e6f4fb] text-[#0e7fb3]',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M21.5 3.6L2.9 10.8c-1 .4-1 1 0 1.3l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.5-1.7zM8.6 13l9.6-6.1c.5-.3.9-.1.5.2l-8 7.2-.3 3.3-1.8-4.6z" />
      </svg>
    ),
  },
}

/* Positions (percent) of the eight channel nodes around the center */
const RING = [
  { left: 50, top: 6 },
  { left: 81, top: 19 },
  { left: 94, top: 50 },
  { left: 81, top: 81 },
  { left: 50, top: 94 },
  { left: 19, top: 81 },
  { left: 6, top: 50 },
  { left: 19, top: 19 },
]

function ChannelNode({ item, style }) {
  const icon = ICONS[item.id] || ICONS.web
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5"
      style={style}
    >
      <span className={`inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border border-black/[0.06] bg-white shadow-[0_10px_24px_-12px_rgba(15,23,42,0.35)] ${icon.bg}`}>
        <span className="h-6 w-6 sm:h-7 sm:w-7">{icon.svg}</span>
      </span>
      <span className="whitespace-nowrap text-[11px] font-semibold text-[#334155]">{item.label}</span>
    </div>
  )
}

export default function Channels({ compact = false }) {
  const { t } = useLang()
  const c = t.home.channels
  const staff = (c.staffIds || ['andi', 'sofia', 'augusto'])
    .map((id) => t.actors.list.find((a) => a.id === id))
    .filter(Boolean)

  return (
    <section className={`relative overflow-hidden bg-white ${compact ? 'py-16 md:py-20' : 'py-20 md:py-28'} border-b border-black/[0.05]`}>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 lg:gap-16 items-center">
          <div className="order-2 lg:order-1">
            <Eyebrow className="!mb-4">{c.eyebrow}</Eyebrow>
            <h2 className="text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-[-0.035em] text-[#0f172a] m-0 mb-4 max-w-[18ch]">
              {c.title}
            </h2>
            <p className="m-0 mb-8 text-base sm:text-lg leading-relaxed text-[#5b6577] max-w-[50ch]">
              {c.subtitle}
            </p>
            <ul className="m-0 p-0 list-none space-y-4 mb-9">
              {c.bullets.map((b, i) => (
                <li key={b.title} className="flex gap-3.5">
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eef4ff] text-[#0f6cbd] text-[11px] font-semibold tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="m-0 text-[1rem] font-semibold text-[#0f172a] tracking-[-0.01em]">{b.title}</p>
                    <p className="m-0 mt-0.5 text-[0.93rem] leading-relaxed text-[#5b6577]">{b.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            {c.cta && (
              <Button href={c.ctaHref || '/staff'} variant="secondary" className="!h-11">
                {c.cta}
              </Button>
            )}
          </div>

          <div className="order-1 lg:order-2 mx-auto w-full max-w-[460px] px-7 sm:px-5">
            <div className="relative aspect-square w-full">
              <div
                className="pointer-events-none absolute inset-[9%] rounded-full border border-dashed border-[#0f6cbd]/25"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-[24%] rounded-full bg-[radial-gradient(circle,rgba(15,108,189,0.12),transparent_70%)]"
                aria-hidden
              />

              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="flex -space-x-3">
                  {staff.map((a, i) => (
                    <span key={a.id} className="rounded-full ring-[3px] ring-white" style={{ zIndex: 10 - i }}>
                      <Avatar actor={a} size="picker" />
                    </span>
                  ))}
                </div>
                <span className="mt-2.5 rounded-full bg-[#0f172a] px-3 py-1 text-[11px] font-semibold text-white whitespace-nowrap">
                  {c.centerLabel}
                </span>
              </div>

              {c.items.slice(0, 8).map((item, i) => (
                <ChannelNode key={item.id} item={item} style={{ left: `${RING[i].left}%`, top: `${RING[i].top}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
