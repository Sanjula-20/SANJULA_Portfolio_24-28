import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDownLeft, RotateCcw } from 'lucide-react'
import gsap from 'gsap'

export default function Paper({ title, children, reduced }) {
  const paper = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const progress = useRef({ value: 0, slope: 0 })
  const [opened, setOpened] = useState(false)

  function paint() {
    const { value, slope } = progress.current
    const width = value * (90 + slope * 20)
    const height = value * (105 - slope * 20)
    const style = paper.current?.style
    style?.setProperty('--edge-x', Math.min(100, width) + '%')
    style?.setProperty('--edge-y', Math.min(100, height) + '%')
    style?.setProperty('--curl', Math.min(1, value * 2))
    style?.setProperty('--tilt', (20 + slope * 22) + 'deg')
    style?.setProperty('--fold-size', Math.min(290, value * 340) + 'px')
  }

  function settle(next) {
    setOpened(next)
    gsap.killTweensOf(progress.current)
    gsap.to(progress.current, { value: next ? 1.8 : 0, slope: 0, duration: reduced ? 0 : .43, ease: 'power3.out', onUpdate: paint })
  }

  useLayoutEffect(() => {
    const fold = progress.current
    return () => gsap.killTweensOf(fold)
  }, [])

  function start(event) {
    if (opened || event.button !== 0 || !event.isPrimary) return
    suppressClick.current = false
    const bounds = paper.current.getBoundingClientRect()
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, width: bounds.width, height: bounds.height }
    gsap.killTweensOf(progress.current)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event) {
    const origin = drag.current
    if (origin?.id !== event.pointerId) return
    const x = Math.max(0, origin.x - event.clientX)
    const y = Math.max(0, origin.y - event.clientY)
    if (Math.hypot(x, y) > 8) suppressClick.current = true
    progress.current.value = Math.min(1.2, x / (origin.width * .63) + y / (origin.height * .85))
    progress.current.slope = (x - y) / Math.max(1, x + y)
    paint()
  }

  function end(event, cancelled = false) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    settle(!cancelled && progress.current.value > .36)
  }

  return <div className="paper" ref={paper}>
    <div className="paper-content" inert={!opened}>{children}</div>
    <div className="paper-cover" aria-hidden="true">
      <span className="mono">SANJULA S. / FIELD NOTES</span>
      <strong>{title}</strong>
      <span className="paper-watermark">✳</span>
    </div>
    <div className="paper-fold" aria-hidden="true" />
    <button type="button" className="peel-handle" aria-expanded={opened} onPointerDown={start} onPointerMove={move}
      onPointerUp={end} onPointerCancel={event => end(event, true)} onLostPointerCapture={event => end(event, true)}
      onClick={event => { if (event.detail === 0 || !suppressClick.current) settle(!opened); suppressClick.current = false }}>
      {opened ? <RotateCcw size={17} /> : <ArrowDownLeft size={17} />}
      {opened ? 'Reset paper' : 'Drag corner or tap'}
    </button>
  </div>
}
