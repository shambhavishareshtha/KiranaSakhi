import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Icon, type IconName } from './icons'
import { ShopScene } from './ShopScene'
import type { Language } from './translations'

gsap.registerPlugin(ScrollTrigger)

const beats = [
  { name: 'The shop', title: 'A day at\nthe kirana.', hindi: 'दुकान छोटी हो सकती है, ज़िम्मेदारियाँ नहीं।', text: 'Behind every counter is a shopkeeper keeping the whole neighbourhood going.' },
  { name: 'The workload', title: 'Too much\nto remember.', hindi: 'हर काम का हिसाब, एक ही दुकान में।', text: 'Stock, udhaar, deliveries and staff all need your attention at once.' },
  { name: 'One instruction', title: 'Say it\nlike you would.', hindi: 'शर्मा जी के नाम ₹350 उधार लिख दो।', text: 'Speak in your own words. Kirana Sakhi can ask for a missing detail before preparing an update.' },
  { name: 'Order returns', title: 'Everything\nin its place.', hindi: 'आप बोलिए। हिसाब अपनी जगह पहुँच जाएगा।', text: 'Find each part of your shop in its own space.' },
]

const tasks: [IconName, string, string][] = [
  ['box', 'Stock running low', 'Rice'],
  ['note', 'Udhaar outstanding', 'Sharma ji'],
  ['bag', 'Delivery waiting', 'Parcel at the counter'],
  ['staff', 'Staff question', 'Today’s attendance'],
]
const areas: [IconName, string, string][] = [
  ['box', 'सामान', 'Products'],
  ['people', 'ग्राहक', 'Customers'],
  ['staff', 'कर्मचारी', 'Employees'],
]
const marker = [0, 1.23, 2.24, 3.28, 4.46, 5.15]
const last = marker.length - 1
const desktopMotion = '(min-width: 960px) and (min-height: 620px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const ShopArtwork = memo(ShopScene)

function BeatCopy({ index }: { index: number }) {
  const beat = beats[index]
  const Heading = index === 0 ? 'h1' : 'h2'
  return (
    <div className="beat-copy">
      <p className="eyebrow"><span />{index === 0 ? 'The Kirana Story' : beat.name}</p>
      <Heading>{beat.title}</Heading>
      <p className={`beat-hindi ${index === 2 ? 'spoken-line' : ''}`} lang="hi">{index === 2 ? `“${beat.hindi}”` : beat.hindi}</p>
      <p className="beat-description">{beat.text}</p>
      {index === 1 && <ul className="task-list">
        {tasks.map(([icon, label, detail]) => <li key={label}><Icon name={icon}/><span>{label}<small>{detail}</small></span></li>)}
      </ul>}
      {index === 2 && <p className="demo-label"><Icon name="mic"/> Illustrated example</p>}
      {index === 3 && <ul className="area-list">
        {areas.map(([icon, hindi, english]) => <li key={english}><Icon name={icon}/><span><b lang="hi">{hindi}</b><small>{english}</small></span></li>)}
      </ul>}
    </div>
  )
}

function Brand() {
  return (
    <section className="brand-reveal" aria-label="Kirana Sakhi">
      <p className="brand-wordmark">Kirana Sakhi</p>
      <span className="brand-rule" />
      <p className="brand-slogan" lang="hi">बोलिए अपनी बात, आसान हो हर हिसाब।</p>
    </section>
  )
}

function LiquidCursor() {
  const trail = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1000px) and (prefers-reduced-motion: no-preference)')
    const layer = trail.current
    if (!layer) return
    const dots = Array.from(layer.children) as HTMLElement[]
    const points = dots.map(() => ({ x: 0, y: 0 }))
    const target = { x: 0, y: 0 }
    let frame = 0
    let active = false
    let nearControl = false

    function animate() {
      const weights = [.28, .18, .11]
      points.forEach((point, index) => {
        point.x += (target.x - point.x) * weights[index]
        point.y += (target.y - point.y) * weights[index]
        dots[index].style.transform = `translate3d(${point.x + 13}px,${point.y + 12}px,0) scale(${nearControl ? 1.20 : 1})`
      })
      if (points.some((point) => Math.abs(point.x - target.x) + Math.abs(point.y - target.y) > .25)) {
        frame = requestAnimationFrame(animate)
      } else {
        frame = 0
      }
    }

    function clear() {
      cancelAnimationFrame(frame)
      frame = 0
      active = false
      layer?.classList.remove('cursor-visible')
    }

    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType !== 'mouse') return
      nearControl = event.target instanceof Element && Boolean(event.target.closest('button, a'))
      target.x = event.clientX
      target.y = event.clientY
      if (!active) {
        points.forEach((point) => Object.assign(point, target))
        active = true
        layer?.classList.add('cursor-visible')
      }
      if (!frame) frame = requestAnimationFrame(animate)
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', clear)
    window.addEventListener('blur', clear)
    media.addEventListener('change', clear)
    return () => {
      clear()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', clear)
      window.removeEventListener('blur', clear)
      media.removeEventListener('change', clear)
    }
  }, [])
  return <div ref={trail} className="liquid-cursor" aria-hidden="true"><i/><i/><i/></div>
}

export function Home({ onChoose }: { onChoose: (language: Language) => void }) {
  const cinema = useRef<HTMLElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const language = useRef<HTMLDivElement>(null)
  const focusLanguage = useRef(false)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const [activeBeat, setActiveBeat] = useState(0)
  const beatRef = useRef(0)
  const [reduced, setReduced] = useState(false)

  useLayoutEffect(() => {
    const story = cinema.current
    const viewport = screen.current
    if (!story || !viewport) return
    const media = gsap.matchMedia()
    media.add({ desktop: desktopMotion, motion: '(prefers-reduced-motion: no-preference)', all: 'all' }, ({ conditions }) => {
      setReduced(!conditions?.motion)
      if (!conditions?.motion) return
      const query = gsap.utils.selector(viewport)
      const time = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } })
      timeline.current = time
      gsap.set(query('.scene-paper'), { y: 32, rotation: -8, transformOrigin: '50% 50%' })
      time.to(query('.scene-shelves'), { x: -14, scale: 1.04, duration: 3.7 }, 0)
        .to(query('.scene-light'), { opacity: .78, duration: .8 }, .42)
        .to(query('.scene-light'), { opacity: 1, duration: .85 }, 2.48)
        .to(query('.scene-foreground'), { x: 9, duration: 3.7 }, 0)
        .to(query('.scene-helpers'), { x: -11, y: 3, duration: 1.55 }, .08)
        .to(query('.scene-helpers'), { x: 2, y: -3, duration: 1.8 }, 1.74)
        .to(query('.scene-right-arm'), { '--pen-angle': '1.7deg', duration: .68 }, 0)
        .to(query('.scene-head'), { '--head-angle': '-10deg', '--head-x': '-12px', '--head-y': '6px', duration: .5 }, .66)
        .to(query('.scene-torso'), { x: -7, y: 4, duration: .5 }, .66)
        .to(query('.scene-left-arm, .scene-brows, .scene-mouth'), { opacity: 0, duration: .24 }, .77)
        .to(query('.scene-raised-arm, .scene-worried-brows, .scene-frown'), { opacity: 1, duration: .24 }, .77)
        .to(query('.scene-paperwork'), { autoAlpha: 1, duration: .3 }, .73)
        .to(query('.scene-paper'), { y: 0, rotation: 0, stagger: .08, duration: .42 }, .73)
        .to(query('.scene-head'), { '--head-angle': '6deg', '--head-x': '4px', '--head-y': '-6px', duration: .45 }, 1.70)
        .to(query('.scene-torso'), { x: 3, y: -2, duration: .45 }, 1.70)
        .to(query('.scene-left-arm, .scene-brows'), { opacity: 1, duration: .24 }, 1.72)
        .to(query('.scene-raised-arm, .scene-worried-brows, .scene-frown'), { opacity: 0, duration: .24 }, 1.72)
        .to(query('.scene-paperwork'), { autoAlpha: .42, duration: .40 }, 1.75)
        .to(query('.scene-speaking'), { opacity: 1, duration: .18 }, 1.87)
        .to(query('.scene-speech'), { autoAlpha: 1, duration: .35 }, 1.79)
        .fromTo(query('.scene-wave path'), { scaleY: .45 }, { scaleY: 1, transformOrigin: '50% 50%', repeat: 2, yoyo: true, stagger: .03, duration: .13, immediateRender: false }, 1.80)
        .fromTo(query('.scene-wave-path'), { opacity: 0 }, { opacity: 1, duration: .48, immediateRender: false }, 1.75)
        .fromTo(query('.scene-record'), { x: -50, y: 24 }, { x: 0, y: 0, duration: .45, immediateRender: false }, 1.76)
        .to(query('.scene-paper'), { x: (index) => [165, -99, -68][index], y: (index) => [170, 197, 310][index], scale: .28, stagger: .06, duration: .59 }, 2.61)
        .to(query('.scene-speech'), { autoAlpha: 0, duration: .45 }, 2.68)
        .to(query('.scene-paperwork'), { autoAlpha: .76, duration: .35 }, 2.73)
        .to(query('.scene-speaking'), { opacity: 0, duration: .24 }, 2.70)
        .to(query('.scene-mouth'), { opacity: 1, duration: .24 }, 2.7)
        .to(query('.scene-head'), { '--head-angle': '0deg', '--head-x': '0px', '--head-y': '-3px', duration: .55 }, 2.63)
        .to(query('.scene-torso'), { x: 0, y: -2, duration: .55 }, 2.63)
        .to(query('.scene-right-arm'), { '--pen-angle': '0deg', duration: .55 }, 2.63)
        .to({}, { duration: .2 }, marker[last] - .2)

      if (!conditions.desktop) {
        return () => { timeline.current = null }
      }
      time.eventCallback('onUpdate', () => {
        const position = time.time()
        const beat = marker.reduce((current, point, index) => position >= point - .36 ? index : current, 0)
        if (beat !== beatRef.current) {
          beatRef.current = beat
          setActiveBeat(beat)
        }
      })
      const trigger = ScrollTrigger.create({
        trigger: story,
        start: () => `top top+=${Number.parseFloat(getComputedStyle(viewport).top)}`,
        end: () => `+=${story.offsetHeight - viewport.offsetHeight}`,
        animation: time, scrub: .32,
      })
      const picture = query('.scene-window')[0]
      const horizontal = gsap.quickTo(picture, 'x', { duration: .55, ease: 'power2.out' })
      const vertical = gsap.quickTo(picture, 'y', { duration: .55, ease: 'power2.out' })
      function move(event: PointerEvent) {
        if (event.pointerType !== 'mouse') return
        horizontal((event.clientX / window.innerWidth - .5) * 20)
        vertical((event.clientY / window.innerHeight - .5) * 14)
      }
      function reset() { horizontal(0); vertical(0) }
      viewport.addEventListener('pointermove', move, { passive: true })
      viewport.addEventListener('pointerleave', reset)
      return () => {
        viewport.removeEventListener('pointermove', move)
        viewport.removeEventListener('pointerleave', reset)
        trigger.kill()
        timeline.current = null
      }
    })
    return () => media.revert()
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (activeBeat === last && focusLanguage.current) {
      language.current?.focus({ preventScroll: true })
      focusLanguage.current = false
    }
  }, [activeBeat])

  function jumpTo(index: number) {
    const story = cinema.current
    const viewport = screen.current
    if (window.matchMedia(desktopMotion).matches && story && viewport) {
      const start = window.scrollY + story.getBoundingClientRect().top - Number.parseFloat(getComputedStyle(viewport).top)
      window.scrollTo(0, start + (story.offsetHeight - viewport.offsetHeight) * marker[index] / marker[last])
      ScrollTrigger.update()
      timeline.current?.scrollTrigger?.getTween()?.progress(1)
    } else {
      const time = timeline.current
      if (time) time.tweenTo(marker[index], { duration: .32, overwrite: true })
      beatRef.current = index
      setActiveBeat(index)
    }
  }

  function skip() {
    if (activeBeat === last) {
      language.current?.focus({ preventScroll: true })
    } else {
      focusLanguage.current = true
      jumpTo(last)
    }
  }

  return (
    <div className="homepage continuous-home">
      <header className="site-header">
        <div className="site-bar">
          <button className="site-logo intro-logo" type="button" onClick={() => jumpTo(0)}><span className="logo-icon"><Icon name="shop"/></span>Kirana Sakhi</button>
          <button className="skip-link" type="button" onClick={skip}>Skip introduction</button>
        </div>
      </header>
      <main ref={cinema} className="cinema" aria-label="The Kirana story">
        <div className="cinema-stage" ref={screen}>
          <div className="scene-window"><ShopArtwork pose={reduced ? Math.min(activeBeat, 3) : 0}/></div>
          <div className="scene-scrim" aria-hidden="true"/>
          <div className="scene-overlay">
            {beats.map((beat, index) => <div key={beat.name} className="scene-caption"
              data-active={activeBeat === index} inert={activeBeat !== index} aria-hidden={activeBeat !== index}>
              <BeatCopy index={index}/>
            </div>)}
            <div className="scene-caption" data-active={activeBeat >= 4} inert={activeBeat < 4} aria-hidden={activeBeat < 4}>
              <Brand/>
              <div id="language" ref={language} tabIndex={-1} className="scene-language" aria-labelledby="language-title"
                data-active={activeBeat === last} inert={activeBeat !== last} aria-hidden={activeBeat !== last}>
                <h2 id="language-title"><span lang="hi">अपनी भाषा चुनें</span>Choose your language</h2>
                <div className="language-options">
                  <button lang="hi" className="button language-option" onClick={() => onChoose('hi')}>हिन्दी</button>
                  <button className="button language-option" onClick={() => onChoose('en')}>English</button>
                </div>
              </div>
            </div>
          </div>
          <nav className="chapter-bar" aria-label="Story chapters">
            <button className="scroll-cue" type="button" onClick={() => activeBeat === last ? jumpTo(0) : jumpTo(activeBeat + 1)}>
              <span><Icon name="chevron"/></span>{activeBeat === last ? 'Replay introduction' : 'Continue story'}
            </button>
            <div className="chapter-indicators">
              {[...beats.map((beat) => beat.name), 'Kirana Sakhi', 'Choose your language'].map((name, index) =>
                <button key={name} type="button" aria-label={name} title={name} aria-current={index === activeBeat ? 'step' : undefined} onClick={() => jumpTo(index)}><span/></button>)}
            </div>
          </nav>
        </div>
      </main>
      <LiquidCursor/>
    </div>
  )
}

