import Aperture from './Aperture'

export default function Loader({ progress }: { progress: number }) {
  return (
    <div className="loader" role="status">
      <Aperture />
      <p>Through Your Lens</p>
      <div className="loader-line"><span style={{ transform: `scaleX(${progress})` }} /></div>
      <span className="sr-only">Loading, {Math.round(progress * 100)} percent</span>
    </div>
  )
}
