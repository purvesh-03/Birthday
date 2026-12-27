import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Scroller } from '../App'
import { site } from '../config/site.config'
import { FrameStore } from '../lib/frames'
import { sound } from '../lib/audio'
import { stage } from '../lib/stage'

type Props = { reduced: boolean; scroller: Scroller; frames: FrameStore; onCaptured: () => void }

export default function CameraScene({ reduced, scroller, frames, onCaptured }: Props) {
  const root = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const [armed, setArmed] = useState(reduced)

  // keep the button on the lens at every screen shape
  useEffect(() => {
    const c = site.camera
    const place = () => {
      const el = button.current!, box = el.parentElement!
      const size = frames.mobile ? c.mobileFrameSize : c.frameSize
      const x = frames.mobile ? (c.lensPoint.x * c.frameSize.width - c.mobileCropLeft) / c.mobileCropWidth : c.lensPoint.x
      const s = Math.max(box.clientWidth / size.width, box.clientHeight / size.height)
      el.style.left = `${(box.clientWidth - size.width * s) / 2 + x * size.width * s}px`
      el.style.top = `${(box.clientHeight - size.height * s) / 2 + c.lensPoint.y * size.height * s}px`
      const d = size.width * s * (frames.mobile ? 0.37 : 0.156)
      el.style.width = el.style.height = `${Math.min(d, box.clientWidth * 0.62, box.clientHeight * 0.42)}px`
    }
    const ro = new ResizeObserver(place)
    ro.observe(button.current!.parentElement!)
    place()
    return () => ro.disconnect()
  }, [frames])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (reduced) {
        ScrollTrigger.create({ trigger: root.current, start: 'top 60%', end: '+=100000', onToggle: (s) => { stage.camera = s.isActive ? 1 : 0 } })
        return
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current, start: 'top 70%', end: 'bottom bottom', scrub: site.animation.scrub, refreshPriority: 1,
          onUpdate: (s) => { stage.camera = s.progress; setArmed(s.progress > 0.9) },
        },
      })
      tl.fromTo('.camera-line', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.2 }, 0.8)
        .to('.camera-line', { autoAlpha: 0, y: -30, duration: 1.2 }, 5)
        .fromTo('.camera-dark', { autoAlpha: 1 }, { autoAlpha: 0, duration: 3, ease: 'none' }, 0.4)
        .to({}, { duration: 3.8 })
    }, root)
    return () => { ctx.revert(); stage.camera = 0 }
  }, [reduced])

  const capture = () => {
    if (busy.current) return
    busy.current = true
    scroller.lock(true)
    sound.shutter()
    const done = () => { busy.current = false; onCaptured() }
    if (reduced) { done(); return }
    gsap.timeline()
      .to('.camera-ui', { autoAlpha: 0, duration: 0.25 })
      .to(stage, { shutter: 1, duration: site.animation.shutterSeconds, ease: 'none' }, 0)
      .to(flash.current, { opacity: 0.92, duration: 0.09 }, site.animation.shutterSeconds)
      .add(done)
      .to(flash.current, { opacity: 0, duration: 1.1, ease: 'power2.out' })
      .set('.camera-ui', { autoAlpha: 1 })
  }

  return (
    <section ref={root} className="camera-scene" aria-label="The camera"
      style={{ height: reduced ? '100svh' : `${site.animation.cameraScroll * 100}svh` }}>
      <div className="camera-stick">
        {!reduced && <div className="camera-dark" aria-hidden="true" />}
        <div className={armed ? 'camera-ui armed' : 'camera-ui'}>
          <h2 className="camera-line">{site.camera.line}</h2>
          <button ref={button} className="lens" onClick={capture} disabled={!armed} aria-label={`${site.camera.prompt} Take the picture`}>
            <span aria-hidden="true" />
          </button>
          <p className="prompt" aria-live="polite">
            {armed && <button onClick={capture} tabIndex={-1}>{site.camera.prompt}<small>Tap the lens</small></button>}
          </p>
        </div>
      </div>
      <div ref={flash} className="flash" aria-hidden="true" />
    </section>
  )
}
