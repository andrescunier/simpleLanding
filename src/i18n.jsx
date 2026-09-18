import { createContext, useContext, useEffect, useState } from 'react'
import { es } from './locales.es'

const LangContext = createContext(null)

// `en` se carga bajo demanda para no duplicar el peso del bundle inicial.
const DICTS = { es }
let enPromise = null
function loadEn() {
  if (!enPromise) {
    enPromise = import('./locales.en').then((m) => {
      DICTS.en = m.en
      return m.en
    })
  }
  return enPromise
}

function detectLang() {
  try {
    const saved = localStorage.getItem('simple-lang')
    if (saved === 'es' || saved === 'en') return saved
  } catch { /* localStorage bloqueado */ }
  return (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(detectLang)
  const [, force] = useState(0)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    if (lang === 'en' && !DICTS.en) {
      loadEn().then(() => force((n) => n + 1))
    }
  }, [lang])

  const setLang = (l) => {
    if (l === 'en' && !DICTS.en) loadEn().then(() => setLangState('en'))
    else setLangState(l)
    try { localStorage.setItem('simple-lang', l) } catch { /* ignorar */ }
  }

  // Mientras `en` baja, mostramos `es` (evita pantalla vacía); se reemplaza al llegar.
  const t = DICTS[lang] || es

  return (
    <LangContext.Provider value={{ lang: DICTS[lang] ? lang : 'es', setLang, t }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
