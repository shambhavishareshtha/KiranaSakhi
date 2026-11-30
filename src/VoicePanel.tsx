import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'
import { semanticReview, type Save, type Shop, type VoiceRetry } from './records-api'
import { copy, type Language } from './translations'
import { createReviewGate, interpret, isCancel, isConfirm, type SubjectContext, type VoiceStep } from './voice.mjs'
import { voiceCaption, voiceCopy, type Notice } from './voice-copy'
import type { useReplies } from './replies'
import './voice.css'

type State =
  | { status: Notice; step?: never }
  | { status: 'reply'; step: VoiceStep }

export function VoicePanel({ language, online, blocked, semanticEnabled, refresh, save, retryResult, speech }: {
  language: Language; online: boolean; blocked: boolean
  refresh: () => Promise<Shop | undefined>; save: Save
  retryResult: VoiceRetry | null
  semanticEnabled: boolean
  speech: ReturnType<typeof useReplies>
}) {
  const [text, setText] = useState('')
  const [transcript, setTranscript] = useState('')
  const [state, setState] = useState<State>({ status: 'ready' })
  const [showWisprHelp, setShowWisprHelp] = useState(false)
  const [allowSemantic, setAllowSemantic] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const context = useRef<SubjectContext>(null)
  const saving = useRef(false)
  const [review] = useState(createReviewGate)
  const currentState = useRef(state)
  const active = useRef(true)
  const dictionary = useRef({ language, say: speech.say })
  dictionary.current = { language, say: speech.say }
  useEffect(() => {
    active.current = true
    return () => { active.current = false; review.cancel() }
  }, [review])
  useEffect(() => {
    if (!retryResult?.saved || !['ready', 'safeRetry'].includes(currentState.current.status)) return
    const status = retryResult.action === 'undoVoice' ? 'reversed' : 'success'
    const result = { status } as State
    currentState.current = result
    setState(result)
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
    currentState.current = next
    setState(next)
    if (next.step?.type === 'question' || next.step?.type === 'proposal') input.current?.focus({ preventScroll: true })
    if (speak) current.say(next.step ? voiceCaption(next.step, current.language) : voiceCopy[current.language][next.status as Notice])
  }

  function reset() {
    if (saving.current || blocked) return
    review.cancel()
    context.current = null
    setText('')
    speech.stop()
    show({ status: 'cancelled' })
    input.current?.focus()
  }

  async function confirm(expected: State) {
    if (currentState.current !== expected || expected.step?.type !== 'proposal' || saving.current || blocked || !online) return
    saving.current = true
    const proposal = expected.step
    setText('')
    speech.stop()
    show({ status: 'saving' }, false)
    try {
      const saved = await save(proposal.action, proposal.data)
      show({ status: saved ? (proposal.action === 'undoVoice' ? 'reversed' : 'success') : 'safeRetry' }, false)
    } finally { saving.current = false }
  }

  async function submit(selection?: string) {
    const raw = text.trim()
    if ((!raw && !selection) || saving.current || blocked || (selection && currentState.current !== state)) return
    const current = currentState.current
    if (!selection && isCancel(raw)) {
      setTranscript(raw)
      reset()
      return
    }
    if (!selection && isConfirm(raw)) {
      if (current.step?.type === 'proposal') {
        setTranscript(raw)
        await confirm(current)
      }
      return
    }
    const attempt = review.start()
    if (!online) {
      review.finish(attempt)
      show({ status: 'unavailable' })
      return
    }
    const last = current.step?.type === 'question' || current.step?.type === 'proposal' ? current.step : null
    const subject = context.current
    const selectedLabel = step?.type === 'question' ? step.options.find(option => option.id === selection)?.label : undefined
    setTranscript(selection ? choiceLabel(selectedLabel ?? '') : raw)
    setText('')
    speech.stop()
    show({ status: 'reviewing' }, false)
    try {
      const shop = await refresh()
      if (!active.current || !review.accepts(attempt)) return
      if (!shop) {
        show({ status: 'unavailable' })
        setText(raw)
        return
      }
      let next = interpret(selection ? '' : raw, shop, last, subject, selection)
      if (next.type === 'unrecognized' && last?.type !== 'question' && !selection) {
        const result = !shop.semanticEnabled ? { status: 'notConfigured' }
          : !allowSemantic ? { status: 'disabled' }
            : await semanticReview(raw, subject, attempt.signal)
        if (!active.current || !review.accepts(attempt)) return
        if (result.status === 'understood' && result.step) next = result.step
        const messages: Record<string, string> = {
          notConfigured: 'semanticNotConfigured', disabled: 'semanticDisabled', limited: 'semanticLimited',
          unavailable: 'semanticUnavailable', invalid: 'semanticTooLong',
        }
        const message = messages[result.status]
        if (message) next = { type: 'answer', key: message, detail: {}, context: null }
      }
      context.current = next.context
      show({ status: 'reply', step: next })
    } finally { review.finish(attempt) }
  }

  function choiceLabel(label: string) {
    if (label === 'purchase') return t.buy
    if (label === 'stock') return t.setStock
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
        aria-describedby={showWisprHelp ? 'dictation-help' : undefined} enterKeyHint="go" readOnly={blocked || state.status === 'saving'}
        onChange={event => setText(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault()
            void submit()
          }
        }}/>
      <div className="voice-actions">
        <button className="button primary" type="submit" disabled={!text.trim() || blocked || state.status === 'saving'}>{t.review}</button>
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
      {step.type === 'proposal' && <button type="button" className="button primary" disabled={blocked || working || !online} onClick={() => void confirm(state)}>{t.confirm}</button>}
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
      </div>}
      {!speech.voice && <p className="voice-foot">{t.noVoice}</p>}
      {speech.failed && <p className="voice-foot" role="status">{t.speechError}</p>}
      {speech.voice && <div className="voice-actions">
        <label className="voice-choice">{t.voice}
          <select value={speech.voice.voiceURI} onChange={event => { speech.stop(); speech.setChoice(event.target.value) }}>
            {speech.available.map(voice => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>)}
          </select>
        </label>
        <button type="button" className="button outline" onClick={speech.stop}>{t.stop}</button>
        <button type="button" className="button outline" disabled={working || !speech.lastText}
          onClick={() => speech.say(speech.lastText, true)}>{t.replay}</button>
      </div>}
    </div>
  </aside>
}

