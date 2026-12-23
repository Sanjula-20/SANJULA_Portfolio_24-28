import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import type { CSSProperties } from 'react'
import './layered-text.css'

type Line = { top: string; bottom: string }
interface LayeredTextProps {
  lines: Line[]
  fontSize?: string
  className?: string
}

export function LayeredText({ lines, fontSize = 'clamp(20px, 4.2vw, 68px)', className = '' }: LayeredTextProps) {
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = container.current
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true }).to('.layered-text-track', {
        yPercent: -50, duration: .8, ease: 'power2.out', stagger: .08,
      })
      const enter = () => timeline.play()
      const leave = () => timeline.reverse()
      element.addEventListener('pointerenter', enter)
      element.addEventListener('pointerleave', leave)
      element.addEventListener('focus', enter)
      element.addEventListener('blur', leave)
      return () => {
        element.removeEventListener('pointerenter', enter)
        element.removeEventListener('pointerleave', leave)
        element.removeEventListener('focus', enter)
        element.removeEventListener('blur', leave)
      }
    }, element)
    return () => context.revert()
  }, [lines])

  return <div ref={container} className={'layered-text ' + className} tabIndex={0}
    aria-label={lines.map(line => line.bottom).filter(word => word.trim()).join(' ')}
    style={{ '--layered-font-size': fontSize } as CSSProperties}>
    <div className="layered-text-list" aria-hidden="true">
      {lines.map((line, index) => <div className="layered-text-line" key={index}
        style={{ '--line-index': index, '--line-center': Math.floor(lines.length / 2) } as CSSProperties}>
        <div className="layered-text-track"><span>{line.top || '\u00a0'}</span><span>{line.bottom || '\u00a0'}</span></div>
      </div>)}
    </div>
  </div>
}
