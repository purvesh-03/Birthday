/* Foreground sprays of leaves, drawn once so no image download is needed. */
const leaf = 'M0 0C18-22 52-24 82 0C52 24 18 22 0 0Z'

function Spray({ className }: { className: string }) {
  return (
    <svg className={`spray ${className}`} viewBox="0 0 320 320" aria-hidden="true">
      <g className="sway">
        <path d="M-10 -10C70 70 150 110 260 150M60 62C70 140 80 180 118 240" fill="none" stroke="currentColor" strokeWidth="3" />
        {[[30,28,-12,1],[34,34,96,1.1],[74,68,-20,1.2],[82,76,108,.9],[126,98,-6,1.3],[132,104,84,1],[186,124,-14,1],[190,128,70,1.1],[256,148,18,1],
          [68,118,140,1],[72,134,40,.9],[84,184,146,.9],[90,196,38,1],[116,238,72,1]].map(([x, y, r, s], i) => (
          <path key={i} d={leaf} fill="currentColor" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
        ))}
      </g>
    </svg>
  )
}

export default function Foliage() {
  return (
    <div className="foliage" aria-hidden="true">
      <Spray className="tl" /><Spray className="tr" /><Spray className="bl" /><Spray className="br" />
    </div>
  )
}
