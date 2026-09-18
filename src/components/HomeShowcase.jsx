import { useLang } from '../i18n'
import Eyebrow from './ui/Eyebrow'
import Reveal from './ui/Reveal'
import { Avatar } from './Actors'

function WhatsAppCard({ actor, copy, ill }) {
  const name = actor.name.split(' Â· ')[0]
  return (
    <div className="card-hover overflow-hidden rounded-[1.4rem] border border-black/[0.08] bg-white shadow-[0_24px_60px_-28px_rgba(16,19,26,0.35)]">
      <div className="flex items-center gap-3 bg-[var(--ink)] px-4 py-3 text-white">
        <Avatar actor={actor} size="sm" />
        <div className="min-w-0 leading-tight">
          <p className="m-0 truncate text-sm font-semibold">{name}</p>
          <p className="m-0 flex items-center gap-1.5 text-[11px] text-white/60">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--voltage)]" aria-hidden="true" />
            {ill.chatStatus}
          </p>
        </div>
        <span className="ml-auto rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/70">
          WhatsApp
        </span>
      </div>

      <div
        className="space-y-3 px-4 py-5"
        style={{
          backgroundImage:
            'radial-gradient(rgba(16,19,26,0.06) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      >
        <div className="flex justify-end">
          <p className="m-0 max-w-[85%] rounded-2xl rounded-br-md bg-[#dcf8e6] px-3.5 py-2.5 text-[14px] leading-snug text-[var(--ink)]">
            {ill.chatUser}
          </p>
        </div>
        <div className="flex items-end gap-2">
          <Avatar actor={actor} size="sm" />
          <div className="max-w-[85%]">
            <p className="m-0 rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[14px] leading-snug text-[var(--ink)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
              {ill.chatReply}
            </p>
            <p className="m-0 mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-2.5 py-1 text-[11px] font-medium text-white">
              <span className="inline-block h-1.5 w-1.5 rounded-[2px] bg-[var(--voltage)]" aria-hidden="true" />
              {ill.chatSource}
            </p>
          </div>
        </div>
        <div className="flex justify-center pt-1">
          <p className="m-0 inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 text-[11px] text-[#4b5563]">
            <span className="inline-block h-0 w-0 border-x-[5px] border-b-[8px] border-x-transparent border-b-[var(--ink)]" aria-hidden="true" />
            {ill.escalatePill}
          </p>
        </div>
      </div>
      <p className="m-0 border-t border-black/[0.06] px-4 py-2.5 text-[11px] text-[#5b6370]">{copy.chatCaption}</p>
    </div>
  )
}

function BrowserFrame({ copy }) {
  return (
    <div className="card-hover overflow-hidden rounded-[1.4rem] border border-black/[0.08] bg-[#0b0e14] shadow-[0_30px_70px_-30px_rgba(16,19,26,0.55)]">
      <div className="flex items-center gap-2 border-b border-white/8 bg-[#161a22] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
        <span className="ml-3 flex-1 truncate rounded-md bg-white/[0.06] px-3 py-1 text-[11px] text-white/60">
          {copy.browserUrl}
        </span>
        <span className="hidden items-center gap-1.5 rounded-full bg-[var(--voltage)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--ink)] sm:inline-flex">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ink)]" aria-hidden="true" />
          {copy.badge}
        </span>
      </div>
      <img
        src="/preview-dashboard.png"
        alt={copy.imageAlt}
        width={640}
        height={250}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
      <div className="grid grid-cols-3 divide-x divide-white/8 border-t border-white/8 bg-[#10131a] text-white">
        {copy.kpis.map((k) => (
          <div key={k.label} className="px-4 py-3">
            <p className="m-0 text-base font-semibold tracking-[-0.02em]" style={{ fontFamily: 'var(--font-display)' }}>
              {k.value}
            </p>
            <p className="m-0 mt-0.5 text-[11px] leading-snug text-white/55">{k.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function HomeShowcase() {
  const { t } = useLang()
  const copy = t.home.showcase
  const ill = t.hero.illustration
  const actor = t.actors.list.find((a) => a.id === copy.actor) || t.actors.list[0]

  return (
    <section className="relative overflow-hidden bg-[var(--paper)] py-20 md:py-28 border-b border-black/[0.05]">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(rgba(16,19,26,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(16,19,26,0.05) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 40%, black, transparent)',
        }}
      />
      <div className="relative z-[1] mx-auto max-w-[1180px] px-4 sm:px-6">
        <Reveal className="mx-auto max-w-[62ch] text-center">
          <Eyebrow className="!mb-4">{copy.eyebrow}</Eyebrow>
          <h2
            className="m-0 mb-4 text-[clamp(1.85rem,4vw,2.85rem)] font-semibold tracking-[-0.035em] text-[var(--ink)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {copy.title}
          </h2>
          <p className="m-0 text-base leading-relaxed text-[#4b5563] sm:text-lg">{copy.body}</p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          <Reveal delay={80} className="min-w-0 lg:mt-8">
            <WhatsAppCard actor={actor} copy={copy} ill={ill} />
          </Reveal>
          <Reveal delay={180} className="min-w-0">
            <BrowserFrame copy={copy} />
            <p className="m-0 mt-3 text-xs text-[#5b6370]">{copy.caption}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
