import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { site } from '../config/site.config'
import { has, url } from '../lib/assets'
import Particles from './Particles'

export default function Reveal({ reduced, onReplay, onBack }: { reduced: boolean; onReplay: () => void; onBack: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const b = site.birthday

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.timeline()
        // out through the lens: a circle of light widens into the clearing
        .fromTo(root.current, { clipPath: 'circle(6% at 50% 50%)' }, { clipPath: 'circle(120% at 50% 50%)', duration: 2.2, ease: 'power3.inOut' })
        .fromTo('.clearing', { scale: 1.35 }, { scale: 1, duration: 6, ease: 'power2.out' }, 0)
        .fromTo('.sun', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.6, ease: 'sine.inOut' }, 0.9)
        .fromTo('.particles', { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, 1.8)
        .fromTo('.birthday .ch', { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power3.out', stagger: 0.07 }, 1.7)
        .fromTo('.after', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.8, ease: 'power2.out' }, 3.4)
    }, root)
    return () => ctx.revert()
  }, [reduced])

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onBack() }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onBack])

  return (
    <div ref={root} className="reveal" role="dialog" aria-modal="true" aria-labelledby="birthday-title" data-lenis-prevent>
      <div className="reveal-bg" aria-hidden="true">
        {has(b.background) && <img className="clearing" src={url(b.background)} alt="" />}
        <div className="sun" />
      </div>
      <Particles kind="fireflies" count={46} />
      <div className="reveal-copy">
        <h2 id="birthday-title" className="birthday" ref={heading} tabIndex={-1} aria-label={b.heading.join(' ')}>
          {b.heading.map((line) => (
            <span className="line" key={line} aria-hidden="true">
              {line.split(' ').map((word, w) => (
                <span className="word" key={w}>{[...word].map((ch, i) => <span className="ch" key={i}>{ch}</span>)}</span>
              ))}
            </span>
          ))}
        </h2>
        <p className="after message">{b.message}</p>
        <p className="after closing">{b.closing}</p>
        <p className="after signature">{site.signature}</p>
        <div className="after actions">
          <button onClick={onReplay}>Replay experience</button>
          <button onClick={onBack}>Back to the camera</button>
        </div>
      </div>
    </div>
  )
}
