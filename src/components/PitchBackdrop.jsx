export default function PitchBackdrop({ variant = 'dark' }) {
  const dark = variant === 'dark'

  return (
    <>
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background: dark
            ? 'linear-gradient(180deg, #10131a 0%, #0d1016 100%)'
            : 'linear-gradient(180deg, #f7f8f5 0%, #f2f3f0 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        aria-hidden="true"
        style={{
          backgroundImage: dark
            ? 'linear-gradient(rgba(244,245,240,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(244,245,240,0.05) 1px, transparent 1px)'
            : 'linear-gradient(rgba(16,19,26,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(16,19,26,0.04) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 30% 20%, black, transparent)',
        }}
      />
      <div
        className={`pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl ${dark ? 'bg-[var(--voltage)]/[0.14]' : 'bg-[#0a7350]/[0.07]'}`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full blur-3xl ${dark ? 'bg-[var(--voltage)]/[0.08]' : 'bg-[#0a7350]/[0.05]'}`}
        aria-hidden="true"
      />
    </>
  )
}
