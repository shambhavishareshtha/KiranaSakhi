import { useEffect, useRef } from 'react'
import { Icon, type IconName } from './icons'
import { copy, sections, type Language, type Section } from './translations'
import { useInstallation } from './browser'
import { Records } from './Records'
import { useShop } from './records-api'
import { recordsCopy } from './records-copy'
import { VoicePanel } from './VoicePanel'
import { useReplies } from './replies'
import { voiceCopy } from './voice-copy'

const sectionIcon: Record<Section, IconName> = {
  overview: 'home',
  products: 'box',
  customers: 'people',
  employees: 'staff',
}

const sectionTone = {
  overview: 'green',
  products: 'green',
  customers: 'red',
  employees: 'gold',
}

export function Workspace({ section, language, online, onLanguage }: {
  section: Section
  language: Language
  online: boolean
  onLanguage: (value: Language) => void
}) {
  const t = copy[language]
  const records = recordsCopy[language]
  const speech = useReplies(language)
  const resultText = (code: string) => code === 'saved' ? records.saved : code === 'uncertain' ? records.uncertain
    : code === 'unsafeUndo' ? records.unsafeUndo : records.errors[code as keyof typeof records.errors] ?? records.validation
  const announce = useRef<(code: string, action: string) => void>(() => {})
  announce.current = (code, action) => speech.say(code === 'saved' && action === 'undoVoice'
    ? voiceCopy[language].reversed : resultText(code))
  const { shop, busy, pending, reachable, message, reload, save, saveVoice, retry, voiceRetry } =
    useShop(online, (code, action) => announce.current(code, action))
  const main = useRef<HTMLElement>(null)
  const install = useInstallation()
  const selected = section === 'overview' ? null : t.features[section]

  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [section])

  return (
    <div className="workspace" lang={language}>
      <a href="#workspace-main" className="workspace-skip" onClick={(event) => { event.preventDefault(); main.current?.focus() }}>{t.main}</a>
      <aside className="sidebar">
        <a href="#/workspace/overview" className="site-logo workspace-logo"><span className="logo-icon"><Icon name="shop"/></span><span lang="en">Kirana Sakhi</span></a>
        <p className="sidebar-label">{t.workspace}</p>
        <nav className="workspace-nav" aria-label={t.navigation}>
          {sections.map((item) => <a key={item} href={`#/workspace/${item}`} aria-current={section === item ? 'page' : undefined}>
            <Icon name={sectionIcon[item]}/><span>{t[item]}</span>
          </a>)}
        </nav>
        <div className="sidebar-bottom"><a href="#/intro"><Icon name="film"/>{t.replay}</a></div>
      </aside>
      <div className="workspace-body">
        <header className="workspace-header">
          <a href="#/workspace/overview" className="site-logo mobile-logo"><span className="logo-icon"><Icon name="shop"/></span><span lang="en">Kirana Sakhi</span></a>
          <span className="desktop-workspace-label">{t.workspace}</span>
          <label className="language-switch">
            <Icon name="globe"/>
            <span className="sr-only">{t.language}</span>
            <select value={language} onChange={(event) => onLanguage(event.target.value as Language)}>
              <option value="en" lang="en">English</option>
              <option value="hi" lang="hi">हिन्दी</option>
            </select>
            <Icon name="chevron" className="select-chevron"/>
          </label>
        </header>
        <main className="workspace-content" id="workspace-main" tabIndex={-1} ref={main}>
          <div className="record-feedback">
            {!online && <p className="offline-banner" role="status"><Icon name="wifi"/>{records.offline}</p>}
            {online && reachable === false && !pending && <div className="offline-banner record-connection" role="status">
              <Icon name="wifi"/>{records.unavailable}<button className="button outline" onClick={reload}>{records.retry}</button>
            </div>}
            {pending && !busy && <div className="offline-banner record-connection" role="alert">
              {records.uncertain}<button className="button outline" disabled={!online} onClick={retry}>{records.retry}</button>
            </div>}
            {(busy || message) && <p className={'record-notice surface ' + (busy || message === 'saved' ? '' : 'record-error')} role="status">
              {busy ? records.saving : resultText(message)}
            </p>}
          </div>
          <div className="workspace-title">
            <p className="eyebrow"><span/>{t[section]}</p>
            <h1>{selected ? t[section] : t.welcome}</h1>
            <p>{selected?.detail ?? t.overviewDetail}</p>
          </div>
          <VoicePanel language={language} online={online} blocked={busy || Boolean(pending)} semanticEnabled={Boolean(shop?.semanticEnabled)}
            refresh={reload} save={saveVoice} retryResult={voiceRetry} speech={speech}/>
          <div className="workspace-records">
            <div className="workspace-section">
              {section !== 'overview'
                ? shop && <Records section={section} shop={shop} language={language} save={save} announce={speech.say} disabled={busy || Boolean(pending) || !online || reachable !== true}/>
                : <section aria-labelledby="shop-sections">
                    <h2 id="shop-sections">{t.chooseSection}</h2>
                    <div className="section-cards">
                      {sections.filter((item) => item !== 'overview').map((item) => <a key={item} href={`#/workspace/${item}`} className="section-card surface">
                        <span className={`section-icon ${sectionTone[item]}`}><Icon name={sectionIcon[item]}/></span>
                        <span className="section-card-copy"><strong>{t[item]}</strong><span>{t.features[item].detail}</span></span>
                      </a>)}
                    </div>
                  </section>}
            </div>
          </div>
          <footer className="workspace-footer">
            <a href="#/intro" className="mobile-replay"><Icon name="film"/>{t.replay}</a>
            {!install.standalone && (install.available
              ? <button className="button outline" onClick={install.prompt}><Icon name="phone"/>{t.install}</button>
              : <details className="install-help">
                  <summary><Icon name="phone"/>{t.install}<Icon name="chevron" className="details-chevron"/></summary>
                  <p>{install.ios ? t.installIOS : t.installHelp}</p>
                </details>)}
          </footer>
        </main>
      </div>
    </div>
  )
}

