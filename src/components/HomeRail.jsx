import { useLayoutEffect, useState } from 'react'
import { useLang } from '../i18n'

const IDS = ['como-se-ve', 'inteligencia', 'como-funciona', 'equipo', 'modulos', 'cierre']

export default function HomeRail() {
  const { lang } = useLang()
  const es = lang === 'es'
  const labels = es
    ? ['Mapa', 'Decisión', 'Tarea', 'Equipo', 'Módulos', 'Cierre']
    : ['Map', 'Decision', 'Task', 'Team', 'Modules', 'Close']
  const [on, setOn] = useState(false)
  const [progress, setProgress] = useState(0)
  const [current, setCurrent] = useState(IDS[0])

  useLayoutEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const y = window.scrollY
      setOn(y > window.innerHeight * 0.42)
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0)
      let active = IDS[0]
      for (const id of IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 140) active = id
      }
      setCurrent(active)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <nav
      className={`home-rail${on ? ' is-on' : ''}`}
      aria-label={es ? 'Recorrido de la página' : 'Page path'}
      inert={on ? undefined : true}
      aria-hidden={on ? undefined : true}
    >
      <span className="home-rail-fill" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      {IDS.map((id, i) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}>{labels[i]}</a>
      ))}
    </nav>
  )
}
