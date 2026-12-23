import * as React from 'react'
import './layered-extrusion.css'

type Props = {
  text?: string
  font?: string
  size?: string
  layers?: number
  depth?: number
  frontColor?: string
  backColor?: string
  speed?: number
  className?: string
}

export function LayeredExtrusion({
  text = 'YOUR NAME',
  font = '"Arial Black", Arial, sans-serif',
  size = 'clamp(12px, 11cqw, 52px)',
  layers = 18, depth = 9, frontColor = 'var(--accent)',
  backColor = '#153c30', speed = 1, className = '',
}: Props) {
  const count = Math.max(2, Math.min(40, Math.round(layers)))
  const words = text.trim().split(/\s+/)
  const style = {
    '--extrusion-font': font, '--extrusion-size': size,
    '--front': frontColor, '--back': backColor,
    '--duration': Math.max(.1, speed) + 's',
  } as React.CSSProperties

  return <div className={'layered-extrusion ' + className} style={style}
    onPointerMove={event => {
      if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const rect = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.setProperty('--tilt-x', ((event.clientY - rect.top) / rect.height - .5) * -10 + 'deg')
      event.currentTarget.style.setProperty('--tilt-y', ((event.clientX - rect.left) / rect.width - .5) * 14 + 'deg')
    }}
    onPointerLeave={event => {
      event.currentTarget.style.removeProperty('--tilt-x')
      event.currentTarget.style.removeProperty('--tilt-y')
    }}>
    <span className="extrusion-accessible">{text}</span>
    <div className="extrusion-scene" aria-hidden="true">
      {words.map((word, row) => <div className="extrusion-word" key={row}
        style={{ '--row': row } as React.CSSProperties}>
        {Array.from({ length: count }, (_, index) => {
          const fraction = (count - index) / count
          return <span className="extrusion-slice" key={index} style={{
            '--offset-x': fraction * depth * .55 + 'px',
            '--offset-y': fraction * depth + 'px',
            '--mix': Math.round(fraction * 100) + '%',
          } as React.CSSProperties}>{word}</span>
        })}
        <span className="extrusion-face">{word}</span>
      </div>)}
    </div>
  </div>
}
