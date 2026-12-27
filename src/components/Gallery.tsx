import { Fragment, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { site } from '../config/site.config'
import { has, url } from '../lib/assets'
import { stage } from '../lib/stage'

/* a photograph changes the gallery's length when it arrives, so the scroll positions are measured again */
let pending = 0
const remeasure = () => { window.clearTimeout(pending); pending = window.setTimeout(() => ScrollTrigger.refresh(), 150) }

export default function Gallery({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const { heading, text, showEmptySlots } = site.gallery
  const categories = site.gallery.categories
    .map((c) => ({ ...c, photos: showEmptySlots ? c.photos : c.photos.filter((p) => has(p.file)) }))
    .filter((c) => c.photos.length)

  useLayoutEffect(() => {
    if (reduced) return
    const mm = gsap.matchMedia(root)
    const report = (p: number) => { stage.gallery = p }

    // desktop: the page scrolls down, the exhibition walks sideways
    mm.add('(min-width: 900px) and (min-height: 560px)', () => {
      root.current!.classList.add('sideways')
      const track = root.current!.querySelector<HTMLElement>('.track')!
      const distance = () => track.scrollWidth - innerWidth
      const walk = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: '.gallery-pin', start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: site.animation.scrub,
          invalidateOnRefresh: true, refreshPriority: 2, onUpdate: (s) => report(s.progress),
        },
      })
      gsap.utils.toArray<HTMLElement>('.shot', root.current).forEach((shot) => {
        const across = { trigger: shot, containerAnimation: walk, start: 'left right', end: 'right left', scrub: true }
        const media = shot.querySelector('.media')
        if (media) gsap.fromTo(media, { scale: 1.09, xPercent: -2.5 }, { scale: 1, xPercent: 2.5, ease: 'none', scrollTrigger: across })
        gsap.fromTo(shot, { y: shot.dataset.lift === 'up' ? 26 : -22 }, { y: shot.dataset.lift === 'up' ? -26 : 22, ease: 'none', scrollTrigger: across })
      })
      return () => { root.current?.classList.remove('sideways'); report(0) }
    })

    // phones and tablets: a natural vertical walk
    mm.add('(max-width: 899px), (max-height: 559px)', () => {
      gsap.to({}, { scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', refreshPriority: 2, onUpdate: (s) => report(s.progress) } })
      gsap.utils.toArray<HTMLElement>('.shot', root.current).forEach((shot) => {
        const media = shot.querySelector('.media')
        if (media) gsap.fromTo(media, { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: shot, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      return () => report(0)
    })
    return () => mm.revert()
  }, [reduced])

  let n = 0
  return (
    <section ref={root} id="gallery" className="gallery">
      <div className="gallery-pin">
        <div className="track">
          <header className="gallery-head">
            <h2>{heading}</h2>
            <p>{text}</p>
          </header>
          {categories.map((c) => (
            <Fragment key={c.id}>
              <h3 className="category">{c.title}</h3>
              {c.photos.map((p) => {
                const i = n++
                const found = has(p.file)
                return (
                  <figure key={c.id + p.file} className={`shot layout-${i % 4}${found ? '' : ' empty'}`} data-lift={i % 2 ? 'up' : 'down'}>
                    <div className="window">
                      {found ? (
                        /* the photograph is shown whole: never cropped, filtered or regenerated */
                        <img className="media" src={url(p.file)} alt={p.alt} decoding="async" onLoad={remeasure}
                          onError={(e) => e.currentTarget.closest('.shot')?.classList.add('failed')} />
                      ) : (
                        <div className="mount">
                          <span>A photograph of yours goes here</span>
                          <code>public/{p.file}</code>
                        </div>
                      )}
                    </div>
                    <figcaption>{p.caption}</figcaption>
                  </figure>
                )
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
