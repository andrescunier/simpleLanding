import { Component, createContext, lazy, Suspense, useContext, useRef, useState } from 'react'
import { useLang } from '../i18n'
import { demoContent } from './content'
import { trackDemo } from './events'

const Panel = lazy(() => import('./DemoPanel'))
const DemoContext = createContext(null)
class DemoBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
export function DemoProvider({ children }) {
  const { lang } = useLang()
  const copy = demoContent[lang]
  const [opened, setOpened] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [seed, setSeed] = useState(null)
  const [context, setContext] = useState(null)
  const [selection, setSelection] = useState({ moduleId: null, integrationIds: [], planIndex: null })
  const trigger = useRef(null)
  const close = () => {
    setOpened(false)
    if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true })
  }
  const open = (scenario) => {
    trigger.current = document.activeElement
    if (copy.scenarios.some(s => s.id === scenario)) setSeed({ id: scenario, token: Date.now() })
    setLoaded(true)
    setOpened(true)
    trackDemo('demo_open', scenario)
  }
  return <DemoContext.Provider value={{ open, opened, context, setContext, selection, setSelection }}>
    {children}
    {loaded && <DemoBoundary fallback={opened && <div className="demo-load-error" role="alert">
      <p>{lang === 'es' ? 'No se pudo cargar la demo. Podés contactar al equipo.' : 'The demo could not load. You can contact the team.'}</p>
      <a href="/contacto" onClick={close}>{copy.contact}</a><button onClick={close}>{copy.close}</button>
    </div>}>
      <Suspense fallback={opened && <div className="demo-load-error" role="status"><p>{lang === 'es' ? 'Cargando demo…' : 'Loading demo…'}</p><button onClick={close}>{copy.close}</button></div>}>
        <Panel opened={opened} close={close} seed={seed} />
      </Suspense>
    </DemoBoundary>}
  </DemoContext.Provider>
}
export function useDemo() { return useContext(DemoContext) }
export function DemoLauncher() {
  const { lang } = useLang()
  const { open, opened } = useDemo()
  return <button className="demo-launcher" onClick={() => open()} aria-label={demoContent[lang].label} aria-haspopup="dialog" aria-expanded={opened}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8H5l-3 2V11.5a9 9 0 1 1 18 0Z" stroke="currentColor" strokeWidth="1.7"/><path d="M7 10h8M7 14h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
    <span className="demo-launcher-label">{demoContent[lang].label}</span>
  </button>
}