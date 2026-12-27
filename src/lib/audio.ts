import { site } from '../config/site.config'
import { has, url } from './assets'

/* Synthesised forest, paper and shutter sounds. Nothing plays until the visitor turns sound on. */
class Sound {
  private ctx?: AudioContext
  private out?: GainNode
  private birdTimer = 0
  private ambience: (() => void) | null = null
  enabled = false

  async setEnabled(on: boolean) {
    this.enabled = on
    if (!on) { this.stop(); return }
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.out = this.ctx.createGain()
      this.out.gain.value = site.sounds.volume
      this.out.connect(this.ctx.destination)
    }
    await this.ctx.resume()
    this.stop()
    this.startAmbience()
  }

  private stop() {
    window.clearTimeout(this.birdTimer)
    this.ambience?.()
    this.ambience = null
  }

  private file(path: string, loop = false) {
    const a = new Audio(url(path))
    a.loop = loop
    a.volume = site.sounds.volume
    a.play().catch(() => {})
    return a
  }

  private noise(seconds: number) {
    const ctx = this.ctx!
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buf
    return src
  }

  private burst(at: number, length: number, type: BiquadFilterType, freq: number, level: number) {
    const ctx = this.ctx!
    const src = this.noise(length), f = ctx.createBiquadFilter(), g = ctx.createGain()
    f.type = type; f.frequency.value = freq
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(level, at + Math.min(0.02, length / 4))
    g.gain.exponentialRampToValueAtTime(0.0001, at + length)
    src.connect(f).connect(g).connect(this.out!)
    src.start(at)
  }

  private startAmbience() {
    if (has(site.sounds.ambience)) {
      const a = this.file(site.sounds.ambience, true)
      this.ambience = () => a.pause()
      return
    }
    const ctx = this.ctx!
    const wind = this.noise(4), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain()
    wind.loop = true
    f.type = 'lowpass'; f.frequency.value = 420
    g.gain.value = 0.07
    lfo.frequency.value = 0.09; depth.gain.value = 180
    lfo.connect(depth).connect(f.frequency)
    wind.connect(f).connect(g).connect(this.out!)
    wind.start(); lfo.start()
    this.ambience = () => { wind.stop(); lfo.stop(); g.disconnect() }

    const chirp = () => {
      const notes = 2 + Math.floor(Math.random() * 4), base = 2200 + Math.random() * 1800
      for (let i = 0; i < notes; i++) {
        const t = ctx.currentTime + i * 0.13, o = ctx.createOscillator(), a = ctx.createGain()
        o.frequency.setValueAtTime(base, t)
        o.frequency.exponentialRampToValueAtTime(base * (0.75 + Math.random() * 0.6), t + 0.09)
        a.gain.setValueAtTime(0.0001, t)
        a.gain.exponentialRampToValueAtTime(0.025, t + 0.02)
        a.gain.exponentialRampToValueAtTime(0.0001, t + 0.11)
        o.connect(a).connect(this.out!)
        o.start(t); o.stop(t + 0.12)
      }
      this.birdTimer = window.setTimeout(chirp, 2500 + Math.random() * 5000)
    }
    this.birdTimer = window.setTimeout(chirp, 900)
  }

  paper() {
    if (!this.enabled || !this.ctx) return
    if (has(site.sounds.paper)) { this.file(site.sounds.paper); return }
    const t = this.ctx.currentTime
    for (let i = 0; i < 5; i++) this.burst(t + i * 0.07 + Math.random() * 0.03, 0.09, 'highpass', 2500, 0.12)
  }

  shutter() {
    if (!this.enabled || !this.ctx) return
    if (has(site.sounds.shutter)) { this.file(site.sounds.shutter); return }
    const t = this.ctx.currentTime
    this.burst(t, 0.05, 'bandpass', 2600, 0.9)
    this.burst(t + 0.02, 0.12, 'lowpass', 500, 0.8)
    this.burst(t + 0.16, 0.07, 'bandpass', 1800, 0.6)
  }
}

export const sound = new Sound()
