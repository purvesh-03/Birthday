import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { site } from '../config/site.config'
import { FrameStore } from '../lib/frames'
import { stage } from '../lib/stage'

const clamp = gsap.utils.clamp(0, 1)

/* The camera footage, fixed behind the whole site. Scroll position picks the frame. */
export default function Backdrop({ frames, reduced }: { frames: FrameStore; reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const veil = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d', { alpha: false })
    if (!ctx) return
    let drawn = '', lastVeil = -1
    const { lastScrollFrame, shutterEndFrame, frameSize, mobileFrameSize } = site.camera
    const { envelopeFrames, galleryFrames } = site.animation
    const source = frames.mobile ? mobileFrameSize : frameSize

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      // sharp on retina screens, but never larger than the footage can fill
      const cover = Math.max(w / source.width, h / source.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, 1 / cover))
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr)
      drawn = ''
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    resize()

    const draw = () => {
      let f = reduced
        ? (stage.camera > 0 ? lastScrollFrame : 1)
        : 1 + (envelopeFrames - 1) * stage.envelope
          + (galleryFrames - envelopeFrames) * stage.gallery
          + (lastScrollFrame - galleryFrames) * clamp(stage.camera / 0.9)
      if (stage.shutter > 0) f = lastScrollFrame + (shutterEndFrame - lastScrollFrame) * stage.shutter
      const index = Math.round(f)
      frames.focus = index

      // dim behind reading material, clear as the lens takes over
      let dim = 0.56 + 0.12 * clamp(stage.envelope * 3) + 0.22 * clamp(stage.gallery * 8)
      const clear = clamp((stage.camera - 0.24) * 3.2) // only once the gallery has left the screen
      dim = dim * (1 - clear) + 0.06 * clear
      if (stage.shutter > 0) dim = 0
      if (Math.abs(dim - lastVeil) > 0.004) { veil.current!.style.opacity = String(dim); lastVeil = dim }

      const img = frames.nearest(index)
      if (!img) return
      const key = `${img.src}|${el.width}x${el.height}`
      if (key === drawn) return
      const s = Math.max(el.width / img.naturalWidth, el.height / img.naturalHeight)
      const w = img.naturalWidth * s, h = img.naturalHeight * s
      ctx.drawImage(img, (el.width - w) / 2, (el.height - h) / 2, w, h)
      el.dataset.frame = String(index)
      drawn = key
    }
    gsap.ticker.add(draw)
    return () => { gsap.ticker.remove(draw); observer.disconnect() }
  }, [frames, reduced])

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={canvas} />
      <div className="veil" ref={veil} />
    </div>
  )
}
