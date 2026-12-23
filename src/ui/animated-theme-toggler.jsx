import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'

const storageKey = 'portfolio-theme'
const hexagon = [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]]

function readTheme() {
  try { return localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light' }
  catch { return 'light' }
}

export function AnimatedThemeToggler({ variant = 'hexagon' }) {
  const [theme, setTheme] = useState(readTheme)
  const button = useRef(null)
  const changing = useRef(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#cfe9f0' : '#132b25')
    try { localStorage.setItem(storageKey, theme) } catch { /* Storage may be unavailable. */ }
  }, [theme])

  async function toggle() {
    if (changing.current) return
    const next = theme === 'dark' ? 'light' : 'dark'
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next)
      return
    }

    const bounds = button.current.getBoundingClientRect()
    const x = bounds.left + bounds.width / 2
    const y = bounds.top + bounds.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const shape = size => variant === 'hexagon'
      ? 'polygon(' + hexagon.map(([dx, dy]) => (x + dx * size) + 'px ' + (y + dy * size) + 'px').join(', ') + ')'
      : 'circle(' + size + 'px at ' + x + 'px ' + y + 'px)'
    changing.current = true
    try {
      const transition = document.startViewTransition(() => flushSync(() => setTheme(next)))
      await transition.ready
      document.documentElement.animate({ clipPath: [shape(0), shape(radius / .866)] },
        { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })
      await transition.finished
    } catch {
      setTheme(next)
    } finally {
      changing.current = false
    }
  }

  return <button type="button" ref={button} className="theme-toggle" data-skip-loader
    aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggle}>
    {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
  </button>
}
