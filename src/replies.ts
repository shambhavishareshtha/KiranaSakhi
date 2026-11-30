import { useEffect, useRef, useState } from 'react'
import type { Language } from './translations'

export function useReplies(language: Language) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [choice, setChoice] = useState('')
  const [failed, setFailed] = useState(false)
  const [lastText, setLastText] = useState('')
  const engine = window.speechSynthesis
  const activated = useRef(window.navigator.userActivation?.hasBeenActive ?? false)
  const active = useRef(true)
  const current = useRef<SpeechSynthesisUtterance | null>(null)
  const available = voices.filter(voice => voice.localService &&
    (language === 'hi' ? /^hi(?:-|$)/i.test(voice.lang) : /^en-in$/i.test(voice.lang)))
  const voice = available.find(item => item.voiceURI === choice) ?? available[0]

  useEffect(() => {
    active.current = true
    function activate() { activated.current = true }
    const events = ['pointerdown', 'keydown', 'click']
    for (const event of events) window.addEventListener(event, activate, { capture: true, once: true })
    return () => {
      active.current = false
      for (const event of events) window.removeEventListener(event, activate, true)
    }
  }, [])

  useEffect(() => {
    if (!engine) return
    const update = () => setVoices(engine.getVoices())
    update()
    engine.addEventListener('voiceschanged', update)
    return () => {
      engine.removeEventListener('voiceschanged', update)
      current.current = null
      engine.cancel()
    }
  }, [engine])

  useEffect(() => {
    current.current = null
    engine?.cancel()
    setFailed(false)
    setLastText('')
  }, [language, engine])

  function stop() {
    current.current = null
    engine?.cancel()
  }

  function say(text: string, replay = false) {
    if (!text || !active.current) return
    setLastText(text)
    stop()
    setFailed(false)
    if (!engine || !voice || typeof SpeechSynthesisUtterance !== 'function') return
    if (!replay && !activated.current && !window.navigator.userActivation?.hasBeenActive) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = voice.lang
    utterance.voice = voice
    utterance.onerror = event => {
      if (current.current === utterance && !['canceled', 'interrupted'].includes(event.error)) setFailed(true)
    }
    current.current = utterance
    try { engine.speak(utterance) } catch { setFailed(true) }
  }

  return { available, voice, setChoice, failed, stop, say, lastText }
}
