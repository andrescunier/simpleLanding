import { useEffect, useRef, useState } from 'react'

/**
 * Reveal on scroll. `as` = etiqueta; `delay` en ms; `stagger` aplica delay incremental a hijos directos.
 * Respeta prefers-reduced-motion (CSS apaga la transición).
 */
export default function Reveal({
  as: Tag = 'div',
  children,
  className = '',
  delay = 0,
  stagger = 0,
  once = true,
  fade = true,
  ...props
}) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setOn(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setOn(true)
            if (once) io.unobserve(el)
          } else if (!once) {
            setOn(false)
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once])

  const style = { ...(props.style || {}) }
  if (delay) style['--reveal-delay'] = `${delay}ms`
  if (stagger) style['--reveal-stagger'] = `${stagger}ms`

  return (
    <Tag
      ref={ref}
      {...props}
      style={style}
      className={`reveal ${stagger ? 'reveal-stagger' : ''} ${fade ? '' : 'reveal-nofade'} ${on ? 'is-in' : ''} ${className}`}
    >
      {children}
    </Tag>
  )
}
