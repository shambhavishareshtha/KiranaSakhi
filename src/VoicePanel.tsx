import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'
import { semanticReview, type Save, type Shop, type VoiceRetry } from './records-api'
import { copy, type Language } from './translations'
import { interpret, isCancel, isConfirm, type SubjectContext, type VoiceStep } from './voice.mjs'
import { voiceCaption, voiceCopy, type Notice } from './voice-copy'
import './voice.css'

const preferenceKey = 'kirana-read-replies'
function readPreference() {
  try { return localStorage.getItem(preferenceKey) === 'on' }
  catch { return false }
}

type State =
  | { status: Notice; step?: never }
  | { status: 'reply'; step: VoiceStep }

function useReplies(language: Language) {
  const [enabled, setEnabled] = useState(readPreference)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [choice, setChoice] = useState('')
  const [failed, setFailed] = useState(false)
  const engine = typeof window.speechSynthesis === 'object' ? window.speechSynthesis : null
  const currentReply = useRef<SpeechSynthesisUtterance | null>(null)
  const available = voices.filter(voice => voice.localService &&
    (language === 'hi' ? /^hi(?:-|$)/i.test(voice.lang) : /^en-in$/i.test(voice.lang)))
  const voice = available.find(item => item.voiceURI === choice) ?? available[0]
  useEffect(() => {
    if (!engine) return
    const update = () => setVoices(engine.getVoices())
    update()
    engine.addEventListener('voiceschanged', update)
    return () => {
      engine.removeEventListener('voiceschanged', update)
      engine.cancel()
    }
  }, [engine])
  useEffect(() => {
    engine?.cancel()
    setFailed(false)
  }, [language, engine])

  function stop() {
    currentReply.current = null
    engine?.cancel()
  }

  function toggle(value: boolean) {
    setEnabled(value)
    if (!value) stop()
    try { localStorage.setItem(preferenceKey, value ? 'on' : 'off') } catch { /* Use the current preference for this visit. */ }
  }

  function say(text: string, replay = false) {
    if ((!enabled && !replay) || !text || !engine || !voice || typeof SpeechSynthesisUtterance !== 'function') return
    stop()
    setFailed(false)
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = voice.lang
    utterance.voice = voice
    utterance.onerror = event => {
      if (currentReply.current === utterance && !['canceled', 'interrupted'].includes(event.error)) setFailed(true)
    }
    currentReply.current = utterance
    try { engine.speak(utterance) } catch { setFailed(true) }
  }
  return { enabled, toggle, available, voice, setChoice, failed, stop, say }
}

export function VoicePanel({ language, online, blocked, semanticEnabled, refresh, save, retryResult }: {
  language: Language; online: boolean; blocked: boolean
  refresh: () => Promise<Shop | undefined>; save: Save
  retryResult: VoiceRetry | null
  semanticEnabled: boolean
}) {
  const [text, setText] = useState('')
  const [transcript, setTranscript] = useState('')
  const [state, setState] = useState<State>({ status: 'ready' })
  const [showWisprHelp, setShowWisprHelp] = useState(false)
  const [allowSemantic, setAllowSemantic] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const context = useRef<SubjectContext>(null)
  const inFlight = useRef(false)
  const review = useRef<AbortController | null>(null)
  const active = useRef(true)
  const speech = useReplies(language)
  const dictionary = useRef({ language, say: speech.say })
  dictionary.current = { language, say: speech.say }
  useEffect(() => {
    active.current = true
    return () => { active.current = false; review.current?.abort() }
  }, [])
  useEffect(() => {
    if (!retryResult?.saved) return
    const status = retryResult.action === 'undoVoice' ? 'reversed' : 'success'
    const current = dictionary.current
    setState({ status })
    current.say(voiceCopy[current.language][status])
  }, [retryResult])

  const t = voiceCopy[language]
  const step = state.step
  const working = state.status === 'reviewing' || state.status === 'saving'
  const caption = step ? voiceCaption(step, language) : t[state.status as Notice]
  const captionLabel = step?.type === 'question' ? t.clarification : step?.type === 'proposal' ? t.proposal
    : state.status === 'ready' || working ? null : t.result

  function show(next: State, speak = true) {
    if (!active.current) return
    const current = dictionary.current
    setState(next)
    if (next.step?.type === 'question' || next.step?.type === 'proposal') input.current?.focus({ preventScroll: true })
    if (speak) current.say(next.step ? voiceCaption(next.step, current.language) : voiceCopy[current.language][next.status as Notice])
  }

  function reset() {
    if ((inFlight.current && !review.current) || blocked) return
    review.current?.abort()
    review.current = null
    inFlight.current = false
    context.current = null
    setText('')
    speech.stop()
    show({ status: 'cancelled' }, false)
    input.current?.focus()
  }

  async function confirm() {
    if (step?.type !== 'proposal' || inFlight.current || blocked || !online) return
    inFlight.current = true
    const proposal = step
    setText('')
    speech.stop()
    show({ status: 'saving' }, false)
    try {
      const saved = await save(proposal.action, proposal.data)
      show({ status: saved ? (proposal.action === 'undoVoice' ? 'reversed' : 'success') : 'safeRetry' })
    } finally { inFlight.current = false }
  }

  async function submit(selection?: string) {
    const raw = text.trim()
    if ((!raw && !selection) || inFlight.current || blocked) return
    if (!selection && isCancel(raw)) {
      setTranscript(raw)
      reset()
      return
    }
    if (!selection && isConfirm(raw)) {
      if (step?.type === 'proposal') {
        setTranscript(raw)
        await confirm()
      }
      return
    }
    if (!online) { show({ status: 'unavailable' }, false); return }
    inFlight.current = true
    const attempt = new AbortController()
    review.current = attempt
    const last = step?.type === 'question' || step?.type === 'proposal' ? step : null
    const selectedLabel = step?.type === 'question' ? step.options.find(option => option.id === selection)?.label : undefined
    setTranscript(selection ? choiceLabel(selectedLabel ?? '') : raw)
    setText('')
    speech.stop()
    show({ status: 'reviewing' }, false)
    try {
      const shop = await refresh()
      if (!active.current || attempt.signal.aborted) return
      if (!shop) {
        if (last) show({ status: 'reply', step: last }, false)
        else show({ status: 'unavailable' }, false)
        setText(raw)
        return
      }
      let next = interpret(selection ? '' : raw, shop, last, context.current, selection)
      if (next.type === 'unrecognized' && !last && !selection && shop.semanticEnabled && allowSemantic) {
        const result = await semanticReview(raw, context.current, attempt.signal)
        if (!active.current || attempt.signal.aborted) return
        if (result.status === 'understood' && result.step) next = result.step
        if (result.status === 'unavailable' || result.status === 'limited') {
          next = { type: 'answer', key: result.status === 'limited' ? 'semanticLimited' : 'semanticUnavailable', detail: {}, context: null }
        }
      }
      context.current = next.context
      show({ status: 'reply', step: next })
    } finally {
      if (review.current === attempt) {
        review.current = null
        inFlight.current = false
      }
    }
  }

  function choiceLabel(label: string) {
    return label === 'credit' ? t.newCredit : label === 'balance' ? t.existingBalance : label
  }

  return <aside className="voice-panel voice-command" aria-labelledby="voice-heading">
    <div className="voice-command-title">
      <span className="voice-icon"><Icon name="mic"/></span>
      <h2 id="voice-heading">{t.heading}</h2>
    </div>
    {state.status === 'reviewing' && <button type="button" className="button outline" onClick={reset}>{t.cancel}</button>}
    <form onSubmit={event => { event.preventDefault(); void submit() }}>
      <label htmlFor="shop-command">{t.field}</label>
      <textarea id="shop-command" ref={input} rows={3} maxLength={420} value={text}
        aria-describedby={showWisprHelp ? 'dictation-help' : undefined} enterKeyHint="go" readOnly={blocked || working}
        onChange={event => setText(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            void submit()
          }
        }}/>
      <div className="voice-actions">
        <button className="button primary" type="submit" disabled={!text.trim() || blocked || working}>{t.review}</button>
        <button type="button" className="button outline" aria-expanded={showWisprHelp} aria-controls="dictation-help"
          onClick={() => { speech.stop(); setShowWisprHelp(true); input.current?.focus() }}>{t.focus}</button>
      </div>
      <div id="dictation-help" hidden={!showWisprHelp}>
        <p>{t.instructions}</p>
        <details className="wispr-setup">
          <summary>{t.firstUse}</summary>
          <ol>{t.setup.map(line => <li key={line}>{line}</li>)}</ol>
          <a href="https://wisprflow.ai/" target="_blank" rel="noreferrer">{t.wisprSite}</a>
        </details>
      </div>
    </form>
    {transcript && <p className="voice-transcript"><strong>{t.transcript}</strong> · {transcript}</p>}
    <div className="voice-caption" role="status" aria-live="polite">
      {captionLabel && <strong className="voice-caption-label">{captionLabel}</strong>}
      <span>{caption}</span>
    </div>
    {step?.type === 'question' && step.options.length > 0 && <ol className="voice-choices">
      {step.options.map(option => <li key={option.id}>
        <button type="button" className="button outline" disabled={blocked || working || !online}
          onClick={() => void submit(option.id)}>{choiceLabel(option.label)}</button>
      </li>)}
    </ol>}
    {(step?.type === 'proposal' || step?.type === 'question') && <div className="voice-actions">
      {step.type === 'proposal' && <button type="button" className="button primary" disabled={blocked || working || !online} onClick={() => void confirm()}>{t.confirm}</button>}
      <button type="button" className="button outline" disabled={blocked || working} onClick={reset}>{t.cancel}</button>
    </div>}
    <ul className="voice-examples" aria-label={t.examplesLabel}>
      {(['products', 'customers', 'employees'] as const).map((section, index) => <li key={section}>
        <strong>{copy[language][section]}</strong> <span>{t.examples[index]}</span>
      </li>)}
    </ul>
    <div className="voice-preferences">
      {semanticEnabled && <div className="semantic-preference">
        <label><input type="checkbox" checked={allowSemantic} disabled={working}
          onChange={event => setAllowSemantic(event.target.checked)}/>{t.semanticOptIn}</label>
        <p className="voice-foot">{t.semanticHelp}</p>
      </div>}
      <label><input type="checkbox" checked={speech.enabled} onChange={event => speech.toggle(event.target.checked)}/>{t.speech}</label>
      {speech.enabled && !speech.voice && <p className="voice-foot">{t.noVoice}</p>}
      {speech.failed && <p className="voice-foot" role="status">{t.speechError}</p>}
      {speech.voice && <div className="voice-actions">
        <label className="voice-choice">{t.voice}
          <select value={speech.voice.voiceURI} onChange={event => { speech.stop(); speech.setChoice(event.target.value) }}>
            {speech.available.map(voice => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}
          </select>
        </label>
        <button type="button" className="button outline" onClick={speech.stop}>{t.stop}</button>
        <button type="button" className="button outline" disabled={working || state.status === 'ready'}
          onClick={() => speech.say(caption, true)}>{t.replay}</button>
      </div>}
    </div>
  </aside>
}

