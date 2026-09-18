function PreviewShell({ label, badge, children, dark = false }) {
  return (
    <div
      className={`rounded-2xl overflow-hidden w-full min-w-0 ring-1 ${
        dark
          ? 'ring-white/10 bg-surface-dark shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)]'
          : 'ring-black/[0.08] bg-white shadow-[0_28px_80px_-24px_rgba(15,20,25,0.45)]'
      }`}
    >
      <div className={`flex items-center justify-between px-3 sm:px-4 py-2.5 border-b gap-2 min-w-0 ${dark ? 'border-white/10' : 'border-black/[0.06] bg-[#FAFAF9]'}`}>
        <span className={`text-xs font-semibold truncate min-w-0 ${dark ? 'text-white/80' : 'text-text-primary'}`}>{label}</span>
        {badge && (
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${dark ? 'bg-emerald-400/15 text-emerald-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'}`}>
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

function BrowserChrome({ dark = false, url }) {
  return (
    <div className={`flex items-center gap-3 px-3.5 py-2.5 border-b shrink-0 ${dark ? 'border-white/10 bg-[#11151c]' : 'border-black/[0.06] bg-[#EEF0F3]'}`}>
      <div className="flex gap-1.5 shrink-0" aria-hidden="true">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.15)]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
      </div>
      {url && (
        <span className={`flex-1 text-center text-[11px] tracking-tight truncate px-3 py-1 rounded-md ${dark ? 'bg-white/[0.06] text-white/60' : 'bg-white text-text-muted border border-black/[0.06] shadow-sm'}`}>
          {url}
        </span>
      )}
    </div>
  )
}

export default function PreviewScreenshot({
  src,
  alt,
  label,
  badge,
  dark = false,
  url,
  aspect = 'aspect-[16/10]',
  objectPosition = 'object-top',
  fullHeight = false,
}) {
  return (
    <PreviewShell label={label} badge={badge} dark={dark}>
      <div className={`overflow-hidden ${dark ? 'bg-[#0B0E14]' : 'bg-[#F4F5F7]'}`}>
        {url && <BrowserChrome dark={dark} url={url} />}
        <div className={fullHeight ? 'w-full' : `${aspect} w-full relative`}>
          <img
            src={src}
            alt={alt}
            className={`w-full ${fullHeight ? 'h-auto block' : `h-full ${objectPosition} object-cover`}`}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </PreviewShell>
  )
}

export { PreviewShell }
