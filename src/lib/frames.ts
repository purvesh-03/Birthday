import { site } from '../config/site.config'
import { url } from './assets'

/* Loads the camera sequence a few frames at a time and always has something to draw. */
export class FrameStore {
  readonly mobile: boolean
  private images: (HTMLImageElement | undefined)[] = []
  private requested = new Set<number>()
  private stopped = false
  focus = 1

  constructor() {
    this.mobile = window.matchMedia('(max-width: 820px) and (orientation: portrait)').matches && !!site.camera.mobileFramePath
  }

  private get last() { return Math.min(site.camera.shutterEndFrame, site.camera.frameCount) }

  private load(i: number): Promise<void> {
    if (this.requested.has(i)) return Promise.resolve()
    this.requested.add(i)
    const pattern = this.mobile ? site.camera.mobileFramePath : site.camera.framePath
    return new Promise((resolve) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => { img.decode().catch(() => {}).then(() => { this.images[i] = img; resolve() }) }
      img.onerror = () => resolve() // a missing frame is skipped; the nearest one is drawn instead
      img.src = url(pattern.replace('{n}', String(i).padStart(4, '0')))
    })
  }

  /* The opening frames plus every sixth one: enough to scrub anywhere without blanks. */
  async preload(onProgress: (p: number) => void) {
    const set = new Set<number>()
    for (let i = 1; i <= Math.min(8, this.last); i++) set.add(i)
    for (let i = 1; i <= this.last; i += 6) set.add(i)
    set.add(Math.min(site.camera.lastScrollFrame, this.last))
    let done = 0
    await Promise.all([...set].map((i) => this.load(i).then(() => onProgress(++done / set.size))))
    void this.loadRest()
  }

  private async loadRest() {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const slow = !!conn && (conn.saveData || /2g|3g/.test(conn.effectiveType ?? ''))
    const step = conn?.saveData ? 3 : 1
    const worker = async () => {
      while (!this.stopped) {
        let next = 0, best = Infinity
        for (let i = 1; i <= this.last; i++) {
          const wanted = i % step === 0 || i >= site.camera.lastScrollFrame
          if (wanted && !this.requested.has(i) && Math.abs(i - this.focus) < best) { best = Math.abs(i - this.focus); next = i }
        }
        if (!next) return
        await this.load(next)
      }
    }
    await Promise.all(Array.from({ length: slow ? 2 : 4 }, worker))
  }

  nearest(i: number): HTMLImageElement | undefined {
    for (let d = 0; d < site.camera.frameCount; d++) {
      const img = this.images[i - d] ?? this.images[i + d]
      if (img) return img
    }
  }

  dispose() { this.stopped = true }
}
