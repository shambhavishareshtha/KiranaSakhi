import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useOnline } from './browser'
import { Home } from './Home'
import { Workspace } from './Workspace'
import { sections, type Language, type Section } from './translations'
import './styles.css'
import './continuous.css'

const languageKey = 'kirana-sakhi-language'

function loadLanguage(): Language | null {
  try {
    const value = localStorage.getItem(languageKey)
    return value === 'hi' || value === 'en' ? value : null
  } catch {
    return null
  }
}

function getSection(hash: string): Section | null {
  const section = hash.match(/^#\/workspace\/([a-z]+)$/)?.[1]
  return sections.find((item) => item === section) ?? null
}

function App() {
  const online = useOnline()
  const [language, setLanguage] = useState(loadLanguage)
  const [hash, setHash] = useState(() => window.location.hash)
  const section = getSection(hash) ?? (!hash && language ? 'overview' : null)

  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    document.documentElement.lang = section ? (language ?? 'en') : 'en'
    document.documentElement.dataset.view = section ? 'workspace' : 'home'
  }, [language, section])

  function changeLanguage(value: Language) {
    setLanguage(value)
    try {
      localStorage.setItem(languageKey, value)
    } catch {
      // Keep the selected language for the current visit when storage is unavailable.
    }
  }

  function openWorkspace() {
    window.location.hash = '/workspace/overview'
    setHash(window.location.hash)
  }

  if (section) return <Workspace section={section} language={language ?? 'en'} online={online} onLanguage={changeLanguage}/>
  return <Home onChoose={(value) => {
    changeLanguage(value)
    openWorkspace()
  }}/>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const serviceWorker = new URL('sw.js', document.baseURI)
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(serviceWorker).catch((error: unknown) => {
      console.warn('Kirana Sakhi could not start offline support.', error)
    })
  }, { once: true })
}

