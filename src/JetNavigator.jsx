import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { animate, useReducedMotion } from 'motion/react'
import './jet-navigator.css'

const routePath = 'M 24 12 C 4 65, 44 105, 24 158 S 4 250, 24 306 S 44 395, 24 452 S 4 545, 24 588'
const clamp = value => Math.max(0, Math.min(1, value))
const nearestAngle = (from, to) => from + ((to - from + 540) % 360 - 180)

export default function JetNavigator({ destination, stops }) {
  const rail = useRef(null)
  const path = useRef(null)
  const jet = useRef(null)
  const position = useRef(null)
  const heading = useRef(90)
  const previousDestination = useRef(null)
  const animation = useRef(null)
  const reduced = useReducedMotion()

  function place(progress, direction = 1, blend = 1, initialAngle = heading.current) {
    if (!path.current || !rail.current || !jet.current) return
    const line = path.current
    const length = line.getTotalLength()
    const distance = clamp(progress) * length
    const point = line.getPointAtLength(distance)
    const before = line.getPointAtLength(Math.max(0, distance - 1))
    const after = line.getPointAtLength(Math.min(length, distance + 1))
    const box = rail.current.getBoundingClientRect()
    const angle = Math.atan2((after.y - before.y) * box.height / 600,
      (after.x - before.x) * box.width / 48) * 180 / Math.PI + (direction < 0 ? 90 : -90)
    const aligned = nearestAngle(initialAngle, angle)
    const rotation = initialAngle + (aligned - initialAngle) * blend
    heading.current = rotation
    position.current = progress
    jet.current.style.transform = `translate(${point.x / 48 * box.width}px, ${point.y / 600 * box.height}px) translate(-50%, -50%) rotate(${rotation}deg)`
  }

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (position.current !== null) place(position.current)
    })
    if (rail.current) observer.observe(rail.current)
    return () => { observer.disconnect(); animation.current?.stop() }
  }, [])

  useEffect(() => {
    const target = clamp(destination / Math.max(1, stops - 1))
    animation.current?.stop()
    if (previousDestination.current === null || reduced) {
      previousDestination.current = destination
      place(target, 1, 1, 0)
      return
    }
    if (previousDestination.current === destination) return
    previousDestination.current = destination
    const start = position.current ?? target
    const direction = target >= start ? 1 : -1
    const initialAngle = heading.current
    const distance = Math.abs(target - start)
    animation.current = animate(start, target, {
      duration: .7 + distance * .9,
      ease: [.22, 1, .36, 1],
      onUpdate: value => {
        const travel = distance ? Math.abs(value - start) / distance : 1
        const t = clamp(travel / .22)
        place(value, direction, t * t * (3 - 2 * t), initialAngle)
      },
    })
    return () => animation.current?.stop()
  }, [destination, stops, reduced])

  return createPortal(<div className="jet-rail" ref={rail} aria-hidden="true">
    <svg className="jet-track" viewBox="0 0 48 600" preserveAspectRatio="none">
      <path d={routePath} className="jet-track-edge" />
      <path d={routePath} className="jet-track-line" ref={path} />
    </svg>
    <div className="jet-aircraft" ref={jet}>
      <svg viewBox="0 0 32 32" width="25" height="25">
        <path d="M16 2c-1.5 0-2.4 2.4-2.7 5.3l-.7 6.2-9 5.8v2.8l9.1-3.1.5 6.3-3.2 2.5v2l6-1.5 6 1.5v-2l-3.2-2.5.5-6.3 9.1 3.1v-2.8l-9-5.8-.7-6.2C18.4 4.4 17.5 2 16 2Z"
          fill="#d6f6dd" stroke="#296347" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M15 7h2l.5 3h-3Z" fill="#296347" />
      </svg>
    </div>
  </div>, document.body)
}
