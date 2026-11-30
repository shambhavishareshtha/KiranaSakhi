import { useEffect, useState } from 'react'

interface InstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let pendingInstall: InstallPromptEvent | null = null
const installChange = 'kirana-install-change'

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  pendingInstall = event as InstallPromptEvent
  window.dispatchEvent(new Event(installChange))
})

function installed() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
}

export function useInstallation() {
  const [standalone, setStandalone] = useState(installed)
  const [available, setAvailable] = useState(() => Boolean(pendingInstall))
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  useEffect(() => {
    const mode = window.matchMedia('(display-mode: standalone)')
    function update() {
      setStandalone(installed())
      setAvailable(Boolean(pendingInstall))
    }
    function onInstalled() {
      pendingInstall = null
      setStandalone(true)
      setAvailable(false)
    }
    window.addEventListener(installChange, update)
    window.addEventListener('appinstalled', onInstalled)
    mode.addEventListener('change', update)
    update()
    return () => {
      window.removeEventListener(installChange, update)
      window.removeEventListener('appinstalled', onInstalled)
      mode.removeEventListener('change', update)
    }
  }, [])

  async function prompt() {
    const event = pendingInstall
    if (!event) return
    pendingInstall = null
    setAvailable(false)
    try {
      const choice = await event.prompt()
      if (choice?.outcome === 'accepted') setStandalone(true)
    } catch {
      // The browser may expire the prompt. The workspace then shows menu guidance.
    }
  }

  return { available, standalone, ios, prompt }
}

export function useOnline() {
  const page = document.documentElement
  const [online, setOnline] = useState(() => navigator.onLine && !page.hasAttribute('data-offline-shell'))
  useEffect(() => {
    function reconnect() {
      page.removeAttribute('data-offline-shell')
      setOnline(true)
    }
    const disconnect = () => setOnline(false)
    window.addEventListener('online', reconnect)
    window.addEventListener('offline', disconnect)
    return () => {
      window.removeEventListener('online', reconnect)
      window.removeEventListener('offline', disconnect)
    }
  }, [page])
  return online
}

