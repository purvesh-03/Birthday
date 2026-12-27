import { useEffect, useRef } from 'react'

/* Drifting pollen in the forest, or fireflies in the clearing. Pauses when out of view. */
export default function Particles({ kind, count }: { kind: 'dust' | 'fireflies'; count: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current!, ctx = el.getContext('2d')
    if (!ctx) return
    const n = window.innerWidth < 700 ? Math.round(count * 0.55) : count
    const fire = kind === 'fireflies'
    const dots = Array.from({ length: n }, () => ({
      x: Math.random(), y: fire ? 0.35 + Math.random() * 0.62 : Math.random(),
      r: fire ? 1.4 + Math.random() * 1.6 : 0.5 + Math.random() * 1.3,
      p: Math.random() * 6.28, s: 0.3 + Math.random() * 0.8,
    }))
    let raf = 0, visible = true, dpr = 1
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); el.width = el.clientWidth * dpr; el.height = el.clientHeight * dpr }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el); size(); window.addEventListener('resize', size)
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const t = ms / 1000
      ctx.clearRect(0, 0, el.width, el.height)
      for (const d of dots) {
        const x = (d.x + Math.sin(t * 0.21 * d.s + d.p) * (fire ? 0.05 : 0.025)) * el.width
        const y = (fire ? d.y + Math.cos(t * 0.33 * d.s + d.p) * 0.04 : (((d.y - t * 0.006 * d.s) % 1) + 1) % 1) * el.height
        const a = fire ? Math.max(0, Math.sin(t * d.s * 1.4 + d.p)) : 0.25 + 0.2 * Math.sin(t * d.s + d.p)
        if (fire) {
          const glow = ctx.createRadialGradient(x, y, 0, x, y, d.r * 9 * dpr)
          glow.addColorStop(0, `rgba(255,222,140,${a})`); glow.addColorStop(0.18, `rgba(231,190,96,${a * 0.45})`); glow.addColorStop(1, 'rgba(231,190,96,0)')
          ctx.fillStyle = glow
          ctx.fillRect(x - d.r * 9 * dpr, y - d.r * 9 * dpr, d.r * 18 * dpr, d.r * 18 * dpr)
        } else {
          ctx.fillStyle = `rgba(241,235,221,${a})`
          ctx.beginPath(); ctx.arc(x, y, d.r * dpr, 0, 7); ctx.fill()
        }
      }
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', size) }
  }, [kind, count])
  return <canvas ref={ref} className="particles" aria-hidden="true" />
}
