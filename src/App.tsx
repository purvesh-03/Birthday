import { useEffect, useMemo, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { site } from './config/site.config'
import { FrameStore } from './lib/frames'
import { sound } from './lib/audio'
import { stage } from './lib/stage'
import Loader from './components/Loader'
import Backdrop from './components/Backdrop'
import Envelope from './components/Envelope'
import Gallery from './components/Gallery'
import CameraScene from './components/CameraScene'
import Reveal from './components/Reveal'
import SoundToggle from './components/SoundToggle'

gsap.registerPlugin(ScrollTrigger)

export type Scroller = { to: (y: number, seconds?: number) => void; lock: (on: boolean) => void }

export default function App() {
  const frames = useMemo(() => new FrameStore(), [])
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    let alive = true
    // never hold the visitor on the loading screen for more than 9 seconds
    const timeout = window.setTimeout(() => alive && setReady(true), 9000)
    Promise.all([frames.preload((p) => alive && setProgress(p)), document.fonts.ready])
      .then(() => alive && setReady(true))
    return () => { alive = false; window.clearTimeout(timeout) }
  }, [frames])

  useEffect(() => {
    if (reduced) return
    const l = new Lenis({ lerp: site.animation.lenisLerp })
    l.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => l.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(l)
    return () => { gsap.ticker.remove(tick); l.destroy(); setLenis(null) }
  }, [reduced])

  const scroller = useMemo<Scroller>(() => ({
    to: (y, seconds = 2.4) => lenis ? lenis.scrollTo(y, { duration: seconds, force: true }) : window.scrollTo(0, y),
    lock: (on) => {
      document.documentElement.classList.toggle('locked', on)
      if (on) lenis?.stop(); else lenis?.start()
    },
  }), [lenis])

  useEffect(() => {
    scroller.lock(!ready || revealed)
    if (ready) ScrollTrigger.refresh()
  }, [ready, revealed, scroller])

  const replay = () => {
    setRevealed(false)
    stage.shutter = 0
    scroller.lock(false)
    lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0)
    ScrollTrigger.update()
  }
  const back = () => { setRevealed(false); stage.shutter = 0 }

  return (
    <div className={reduced ? 'app reduced' : 'app'}>
      {!ready && <Loader progress={progress} />}
      <Backdrop frames={frames} reduced={reduced} />
      <main inert={revealed || !ready}>
        <Envelope reduced={reduced} scroller={scroller} onOpen={() => sound.paper()} />
        <Gallery reduced={reduced} />
        <CameraScene reduced={reduced} scroller={scroller} frames={frames} onCaptured={() => setRevealed(true)} />
      </main>
      {revealed && <Reveal reduced={reduced} onReplay={replay} onBack={back} />}
      <SoundToggle />
    </div>
  )
}
