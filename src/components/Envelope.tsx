import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Scroller } from '../App'
import { site } from '../config/site.config'
import { has, url } from '../lib/assets'
import { stage } from '../lib/stage'
import Foliage from './Foliage'
import Particles from './Particles'

/* Final resting place of each print: offsets are fractions of the viewport. */
const wideFive = [
  { x: -0.33, y: -0.06, r: -8, s: 1.02 }, { x: -0.16, y: 0.11, r: 4, s: 0.94 }, { x: 0.01, y: -0.08, r: -2, s: 1.12 },
  { x: 0.18, y: 0.1, r: -5, s: 0.96 }, { x: 0.34, y: -0.04, r: 7, s: 1 },
]
const tallFive = [
  { x: -0.22, y: -0.22, r: -8, s: 0.96 }, { x: 0.23, y: -0.17, r: 6, s: 0.92 }, { x: -0.02, y: 0.02, r: -2, s: 1.14 },
  { x: -0.23, y: 0.24, r: 5, s: 0.92 }, { x: 0.23, y: 0.21, r: -6, s: 0.96 },
]

const wideFour = [
  { x: -0.3, y: 0.01, r: -7, s: 1.04 }, { x: -0.1, y: -0.03, r: 3, s: 1.04 },
  { x: 0.1, y: 0.02, r: -3, s: 1.04 }, { x: 0.3, y: -0.01, r: 6, s: 1.04 },
]
const tallFour = [
  { x: -0.23, y: -0.18, r: -6, s: 1 }, { x: 0.23, y: -0.16, r: 5, s: 1 },
  { x: -0.23, y: 0.18, r: 4, s: 1 }, { x: 0.23, y: 0.2, r: -5, s: 1 },
]

export default function Envelope({ reduced, scroller, onOpen }: { reduced: boolean; scroller: Scroller; onOpen: () => void }) {
  const root = useRef<HTMLElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const photos = site.envelopePhotos.filter((p) => has(p.file)).slice(0, 5)
  const openRef = useRef(onOpen)
  openRef.current = onOpen

  useLayoutEffect(() => {
    if (reduced) return
    const mm = gsap.matchMedia(root)
    mm.add({ tall: '(max-aspect-ratio: 1/1)', wide: '(min-aspect-ratio: 1001/1000)' }, (context) => {
      const four = photos.length <= 4
      const spots = context.conditions!.tall ? (four ? tallFour : tallFive) : (four ? wideFour : wideFive)
      const box = () => root.current!.querySelector<HTMLElement>('.env-pin')!
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.env-pin', start: 'top top', end: () => `+=${innerHeight * site.animation.envelopeScroll}`,
          pin: true, scrub: site.animation.scrub, invalidateOnRefresh: true, refreshPriority: 3,
          onUpdate: (self) => { stage.envelope = self.progress },
        },
      })
      trigger.current = tl.scrollTrigger!
      tl.to('.intro, .hint', { autoAlpha: 0, y: -24, duration: 0.7 }, 0)
        // 1. the envelope comes closer
        .to('.envelope', { scale: 1.08, yPercent: 14, duration: 1.4 }, 0)
        .to('.spray.tl, .spray.bl', { xPercent: -34, duration: 3, ease: 'none' }, 0)
        .to('.spray.tr, .spray.br', { xPercent: 34, duration: 3, ease: 'none' }, 0)
        // 2. the seal parts
        .call(() => openRef.current(), [], 1.2)
        .to('.seal-l', { x: -22, y: 6, rotate: -16, duration: 0.7 }, 1.2)
        .to('.seal-r', { x: 22, y: 12, rotate: 14, duration: 0.7 }, 1.2)
        .to('.seal', { autoAlpha: 0, duration: 0.4 }, 1.75)
        // 3. the flap opens, then drops behind whatever comes out
        .to('.flap', { rotateX: 180, duration: 1.3 }, 1.8)
        .set('.flap', { zIndex: 1 }, 2.6)
        // 4. the letter rises, is read, and settles back
        .to('.letter', { yPercent: -88, duration: 1.3 }, 3)
        .to('.letter', { yPercent: -18, scale: 0.94, autoAlpha: 0, duration: 0.9 }, 5.3)

      // 5 + 6. prints come up out of the pocket one by one, then spread
      gsap.utils.toArray<HTMLElement>('.env-print', root.current).forEach((el, i) => {
        const spot = spots[i], at = 5.5 + i * 0.42
        tl.fromTo(el, { y: 0, x: 0, rotate: (i - 1.5) * 1.5, autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, duration: 0.15 }, at)
          .to(el, { y: () => -box().clientHeight * 0.3, scale: 0.9, duration: 0.7, ease: 'power2.out' }, at)
          .set(el, { zIndex: 10 + i }, at + 0.7)
          .to(el, {
            // the envelope sits lower than the middle of the screen, so measure from there
            x: () => spot.x * box().clientWidth,
            y: () => spot.y * box().clientHeight - box().clientHeight * 0.09,
            rotate: spot.r, scale: spot.s * (context.conditions!.tall ? 1.2 : 1.34), duration: 1.3,
          }, at + 0.7)
      })
      // 7 + 8. the envelope recedes and the prints take over
      tl.to('.env-body', { autoAlpha: 0.12, duration: 1.4 }, 7.4)
        .to('.foliage, .env-fog, .env-rays', { autoAlpha: 0, duration: 1.4 }, 7.4)
        .to({}, { duration: 1 })
      return () => { trigger.current = null; stage.envelope = 0 }
    })
    return () => mm.revert()
  }, [reduced])

  const open = () => {
    const t = trigger.current
    if (t) scroller.to(t.start + (t.end - t.start) * 0.98, 6)
    else document.getElementById('gallery')?.scrollIntoView()
  }

  const name = site.fatherName ? `Dear ${site.fatherName},` : 'Dear Dad,'

  return (
    <section ref={root} className="env-scene" aria-label="An envelope for Dad">
      <div className="env-pin">
        <div className="env-rays" aria-hidden="true" />
        <div className="env-fog" aria-hidden="true"><i /><i /><i /></div>
        <Particles kind="dust" count={60} />
        <Foliage />
        <h1 className="intro">{site.intro}</h1>

        <div className="envelope">
          <div className="env-body env-back" />
          <div className="letter">
            <p className="letter-greeting">{name}</p>
            {site.letter.map((line) => <p key={line}>{line}</p>)}
          </div>
          {photos.map((p) => (
            <figure className="env-print" key={p.file}>
              <img src={url(p.file)} alt={p.alt} />
            </figure>
          ))}
          <div className="env-body env-front" aria-hidden="true">
            <i className="side" /><i className="bottom" />
            <p className="hand">{site.envelopeText}</p>
            <svg className="sprig" viewBox="0 0 80 150">
              <path d="M38 148C40 100 34 60 52 6" />
              {[[39,120,-1],[39,103,1],[38,88,-1],[39,72,1],[41,58,-1],[44,43,1],[48,28,-1]].map(([x, y, d]) => (
                <path key={y} className="blade" d={`M${x} ${y}q${d * 26} -4 ${d * 28} -24q${-d * 24} 2 ${-d * 28} 24Z`} />
              ))}
              <circle cx="52" cy="7" r="4" />
            </svg>
          </div>
          <div className="env-body flap" aria-hidden="true"><i className="face outer" /><i className="face inner" /></div>
          <button className="env-body seal" onClick={open} aria-label="Open the envelope">
            <span className="seal-l" /><span className="seal-r" />
          </button>
        </div>

        <button className="hint" onClick={open}>
          {site.scrollHint}
          <i aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
