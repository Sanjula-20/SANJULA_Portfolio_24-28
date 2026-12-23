import { useEffect, useRef, useState } from 'react'
import { CornerDownLeft } from 'lucide-react'
import { AnimatedThemeToggler } from './ui/animated-theme-toggler'
import './welcome.css'

const rows = [
  ['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'delete'],
  ['tab', ...'QWERTYUIOP', '[', ']', '\\'],
  ['caps', ...'ASDFGHJKL', ';', "'", 'Enter'],
  ['shift', ...'ZXCVBNM', ',', '.', '/', 'shift'],
  ['ctrl', 'alt', 'cmd', 'space', 'cmd', '←', '↑', '↓', '→'],
]
const wideKeys = { esc: 1.45, delete: 1.6, tab: 1.5, caps: 1.6, Enter: 1.9, shift: 1.85, space: 6, ctrl: 1.3, alt: 1.3, cmd: 1.4 }

const commands = { 'sanjula s': 'home', project: 'projects', projects: 'projects' }
const normalize = value => value.trim().toLowerCase().replace(/\s+/g, ' ')

export default function Welcome({ onNavigate }) {
  const [greeted, setGreeted] = useState(false)
  const [pressed, setPressed] = useState('')
  const inputTime = useRef(null)
  const buffer = useRef('')
  const [typed, setTyped] = useState('')
  const [unknown, setUnknown] = useState(false)

  function greet(key) {
    setGreeted(true)
    setPressed(key)
    clearTimeout(inputTime.current)
    inputTime.current = setTimeout(() => setPressed(''), 260)
  }

  function updateText(value) {
    buffer.current = value.slice(0, 48)
    setTyped(buffer.current)
    setUnknown(false)
    const destination = commands[normalize(buffer.current)]
    if (typeof destination === 'string') onNavigate(destination)
  }

  function typeKey(key) {
    greet(key)
    const current = buffer.current
    if (key === 'esc') updateText('')
    else if (key === 'delete') updateText(current.slice(0, -1))
    else if (key.length === 1 || key === 'space') updateText(current + (key === 'space' ? ' ' : key))
  }

  function submit() {
    const command = normalize(buffer.current)
    if (!command) onNavigate('home')
    else if (typeof commands[command] === 'string') onNavigate(commands[command])
    else setUnknown(true)
  }

  useEffect(() => {
    function onKeyDown(event) {
      if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.key === 'Tab') return
      const editing = event.target instanceof HTMLInputElement
      if (editing && event.key !== 'Enter' && event.key !== 'Escape') return
      if (event.key === 'Enter') {
        if (event.target instanceof Element && event.target.closest('button:not(.welcome-key)')) return
        event.preventDefault()
        submit()
      } else if (event.key === 'Backspace' || event.key === 'Escape') {
        event.preventDefault()
        typeKey(event.key === 'Backspace' ? 'delete' : 'esc')
      } else if (event.key.length === 1) {
        if (event.key === ' ' && event.target instanceof Element && event.target.closest('button:not(.welcome-key)')) return
        event.preventDefault()
        typeKey(event.key === ' ' ? 'space' : event.key.toUpperCase())
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      clearTimeout(inputTime.current)
    }
  }, [onNavigate])

  return <main className="welcome-screen">
    <header className="welcome-top"><AnimatedThemeToggler variant="hexagon" /></header>
    <div className="welcome-content">
      <div className="welcome-message" aria-live="polite">
        <h1 key={greeted ? 'hello' : 'welcome'}>{greeted ? 'Hello!' : 'Welcome.'}</h1>
        <p>Type <kbd>Sanjula S</kbd> for Home or <kbd>project</kbd> for Projects.</p>
        <input className="welcome-command" aria-label="Portfolio command" autoComplete="off" spellCheck={false}
          placeholder="Type here or press Enter for Home" value={typed} maxLength={48}
          aria-describedby={unknown ? 'welcome-command-help' : undefined}
          onChange={event => { setGreeted(true); updateText(event.target.value) }} />
        {unknown && <p id="welcome-command-help" role="status">Try Sanjula S or project. Esc clears your text.</p>}
      </div>
      <div className="welcome-keyboard" aria-label="Interactive welcome keyboard">
        {rows.map((row, index) => <div className="welcome-key-row" key={index}>
          {row.map((key, column) => key === 'Enter'
            ? <button className="welcome-key welcome-enter" key={key} type="button" style={{ '--key-width': wideKeys[key] }}
                aria-label="Enter portfolio" onClick={submit}>Enter <CornerDownLeft aria-hidden="true" /></button>
            : <button className="welcome-key" key={key + column} type="button" tabIndex={-1}
                aria-label={key} data-pressed={pressed === key} style={{ '--key-width': wideKeys[key] ?? 1 }} onClick={() => typeKey(key)}>
                {key === 'space' ? <span className="welcome-space-mark" aria-hidden="true" /> : key}
              </button>)}
        </div>)}
      </div>
    </div>
  </main>
}
