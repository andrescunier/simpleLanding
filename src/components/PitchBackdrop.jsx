export default function PitchBackdrop({ variant = 'dark' }) {
  const dark = variant === 'dark'

  return (
    <>
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background: dark
            ? 'linear-gradient(180deg, #0f172a 0%, #0b1324 100%)'
            : 'linear-gradient(180deg, #fafbfd 0%, #f6f7fb 100%)',
        }}
      />
      <div
        className={`pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl ${dark ? 'bg-[#2f7fd7]/25' : 'bg-[#0f6cbd]/[0.07]'}`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full blur-3xl ${dark ? 'bg-[#4f6fe8]/16' : 'bg-[#0f6cbd]/[0.05]'}`}
        aria-hidden="true"
      />
    </>
  )
}
