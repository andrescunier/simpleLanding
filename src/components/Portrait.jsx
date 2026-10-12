import { useState } from 'react'

export default function Portrait({ actor, className = '', size = 256, eager = false, decorative = false, ...props }) {
  const [fallback, setFallback] = useState(false)
  const [broken, setBroken] = useState(false)
  if (broken) return <span className={`portrait-fallback ${className}`} aria-label={decorative ? undefined : actor.name} aria-hidden={decorative || undefined}>{actor.name?.[0] || 'S'}</span>
  return <img {...props} className={`portrait-image ${className}`} src={fallback ? `/${actor.id}.jpg` : `/portraits/${actor.id}-${size}.webp`}
    srcSet={fallback ? undefined : `/portraits/${actor.id}-96.webp 96w, /portraits/${actor.id}-256.webp 256w, /portraits/${actor.id}-480.webp 480w`}
    sizes={size === 96 ? '64px' : size === 480 ? '(max-width: 767px) 45vw, 260px' : '(max-width: 767px) 144px, 176px'}
    width={size} height={size} alt={decorative ? '' : actor.name} loading={eager ? 'eager' : 'lazy'} decoding="async"
    onError={() => fallback ? setBroken(true) : setFallback(true)} />
}