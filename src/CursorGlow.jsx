import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import './cursor-glow.css'

export default function CursorGlow() {
  const canvas = useRef(null)

  useEffect(() => {
    const surface = canvas.current
    const context = surface?.getContext('2d')
    if (!context) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fine = window.matchMedia('(pointer: fine)')
    let frame = 0
    let target = null
    let head = null
    let points = []
    let lastMove = 0
    const rings = new Set()

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      surface.width = window.innerWidth * ratio
      surface.height = window.innerHeight * ratio
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    function draw(now) {
      frame = 0
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
      if (reduced.matches || !fine.matches) {
        points = []
        head = null
        return
      }
      if (target && now - lastMove < 90) {
        if (!head) head = { ...target }
        head.x += (target.x - head.x) * .55
        head.y += (target.y - head.y) * .55
        points.unshift({ ...head, time: now })
      }
      points = points.filter(point => now - point.time < 550)
      let length = 0
      for (let i = 1; i < points.length; i++) {
        length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
        if (length > 290) { points.length = i; break }
      }
      context.lineCap = 'round'
      for (let i = points.length - 1; i > 0; i--) {
        const a = points[i]
        const b = points[i - 1]
        const strength = (1 - i / points.length) * Math.max(0, 1 - (now - b.time) / 550)
        if (strength <= 0) continue
        for (const [width, color, opacity] of [
          [22, '52, 158, 103', .12],
          [10, '80, 202, 133', .42],
          [3.6, '216, 255, 212', .95],
        ]) {
          context.beginPath()
          context.moveTo(a.x, a.y)
          context.lineTo(b.x, b.y)
          context.lineWidth = width * strength
          context.strokeStyle = 'rgba(' + color + ',' + opacity * strength + ')'
          context.stroke()
        }
      }
      if (points.length || (target && now - lastMove < 90)) frame = requestAnimationFrame(draw)
      else head = null
    }
    function move(event) {
      if (reduced.matches || !fine.matches || event.pointerType !== 'mouse') return
      target = { x: event.clientX, y: event.clientY }
      lastMove = performance.now()
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function click(event) {
      if (!(event.target instanceof Element) || event.detail === 0) return
      const control = event.target.closest('button, a[href], [role="button"]')
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return
      const rect = control.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const ring = document.createElement('span')
      ring.className = 'cursor-click-ring'
      ring.setAttribute('aria-hidden', 'true')
      Object.assign(ring.style, {
        left: rect.left - 4 + 'px', top: rect.top - 4 + 'px',
        width: rect.width + 8 + 'px', height: rect.height + 8 + 'px',
        borderRadius: Math.max(12, Math.min(rect.height / 2 + 4, 32)) + 'px',
      })
      const parent = control.closest('dialog[open]') || document.body
      parent.appendChild(ring)
      rings.add(ring)
      const animation = ring.animate(
        reduced.matches
          ? [{ opacity: .8 }, { opacity: 0 }]
          : [{ opacity: .9, transform: 'scale(.97)' }, { opacity: .65, transform: 'scale(1.08)', offset: .4 }, { opacity: 0, transform: 'scale(1.18)' }],
        { duration: reduced.matches ? 150 : 600, easing: 'cubic-bezier(.2,.7,.2,1)' }
      )
      animation.onfinish = () => { ring.remove(); rings.delete(ring) }
      animation.oncancel = () => { ring.remove(); rings.delete(ring) }
    }
    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('click', click, true)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('click', click, true)
      rings.forEach(ring => ring.remove())
    }
  }, [])

  return createPortal(<canvas ref={canvas} className="cursor-glow-canvas" aria-hidden="true" />, document.body)
}
