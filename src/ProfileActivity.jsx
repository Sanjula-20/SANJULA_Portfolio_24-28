import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, RotateCcw, X } from 'lucide-react'
import { github, leetcode } from './content'
import './profile-activity.css'

const profiles = {
  github: { name: 'GitHub', url: github, unit: 'contributions' },
  leetcode: { name: 'LeetCode', url: leetcode, unit: 'submissions' },
}
const palette = ['#dce9df', '#9bd6a6', '#55b86c', '#27944a', '#16743a']
const dayMs = 86400000

function calendarDays(data, platform) {
  const today = new Date()
  const end = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  const start = end - 364 * dayMs
  const first = start - new Date(start).getUTCDay() * dayMs
  const lookup = new Map(data.map(day => [day.date, day]))
  const days = []
  for (let time = first; time <= end; time += dayMs) {
    const date = new Date(time).toISOString().slice(0, 10)
    const item = lookup.get(date)
    days.push({
      date, time, col: Math.floor((time - first) / (7 * dayMs)), row: new Date(time).getUTCDay(),
      level: time < start ? null : item?.level ?? (platform === 'leetcode' ? 0 : null),
      count: time < start ? null : item?.count ?? (platform === 'leetcode' && !item ? 0 : null),
    })
  }
  return days
}

function describe(day, unit) {
  const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(day.time)
  return date + ' · ' + (day.count !== null ? day.count + ' ' + unit : day.level === null ? 'No data' : 'Activity level ' + day.level)
}

function Heatmap({ days, unit }) {
  const [mode, setMode] = useState('3d')
  const [selected, setSelected] = useState(null)
  const valid = days.filter(day => day.level !== null)
  const columns = days.at(-1).col + 1
  const active = selected === null ? null : valid[selected]
  const index = new Map(valid.map((day, i) => [day.date, i]))
  const ordered = [...days].sort((a, b) => a.col + a.row - b.col - b.row || a.col - b.col)
  const width = mode === '3d' ? (columns + 7) * 9 + 18 : columns * 12 + 4
  const height = mode === '3d' ? (columns + 7) * 4.5 + 34 : 90
  function move(event) {
    if (mode === '2d' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      setSelected(current => current ?? 0)
      setMode('3d')
      return
    }
    const delta = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!delta) return
    event.preventDefault()
    setSelected(current => Math.max(0, Math.min(valid.length - 1, (current ?? 0) + delta)))
  }
  return <>
    <div className="activity-chart-controls">
      <span>Daily activity</span>
      <div className="activity-view-toggle" aria-label="Chart view">
        {['2d', '3d'].map(view => <button key={view} type="button" aria-pressed={mode === view}
          onClick={() => { setMode(view); setSelected(null) }}>{view.toUpperCase()}</button>)}
      </div>
    </div>
    <svg className="activity-chart" viewBox={'0 0 ' + width + ' ' + height} role="img" tabIndex={0}
      aria-label={mode === '2d' ? 'Activity heatmap. Select a day to open the 3D view. Use arrow keys to inspect days.' : 'Activity heatmap. Use arrow keys to inspect days.'} onKeyDown={move}
      onFocus={() => setSelected(0)} onBlur={() => setSelected(null)} onPointerLeave={() => setSelected(null)}>
      {(mode === '3d' ? ordered : days).map(day => {
        const level = day.level ?? 0
        const color = day.level === null ? '#e8efe9' : palette[level]
        const i = index.get(day.date)
        const events = i === undefined ? {} : {
          onPointerEnter: () => setSelected(i),
          onClick: () => { setSelected(i); if (mode === '2d') setMode('3d') },
          style: { cursor: 'pointer' },
        }
        const selectedDay = active?.date === day.date
        if (mode === '2d') return <g key={day.date} {...events}>
          {i !== undefined && <title>{describe(day, unit)}</title>}
          <rect x={day.col * 12 + 2} y={day.row * 12 + 2} width="10" height="10" rx="2"
            fill={color} stroke={selectedDay ? '#214c39' : 'none'} />
        </g>
        const x = 66 + (day.col - day.row) * 9
        const y = 20 + (day.col + day.row) * 4.5
        const z = day.level === null ? 0 : level * 4 + 1
        const points = (...pairs) => pairs.map(pair => pair.join(',')).join(' ')
        const top = [[x, y - z], [x + 8, y - z + 4], [x, y - z + 8], [x - 8, y - z + 4]]
        return <g key={day.date} {...events}>
          {i !== undefined && <title>{describe(day, unit)}</title>}
          <polygon points={points(top[3], top[2], [x, y + 8], [x - 8, y + 4])} fill={color} style={{ filter: 'brightness(.78)' }} />
          <polygon points={points(top[2], top[1], [x + 8, y + 4], [x, y + 8])} fill={color} style={{ filter: 'brightness(.65)' }} />
          <polygon points={points(...top)} fill={color} stroke={selectedDay ? '#214c39' : 'none'} strokeWidth="1.5" />
        </g>
      })}
    </svg>
    <div className="activity-chart-caption">
      <span aria-live="polite">{active ? describe(active, unit) : mode === '2d' ? 'Select a day to open its 3D view' : 'Hover or focus the chart to inspect a day'}</span>
      <span className="activity-legend">Less {palette.map(color => <i key={color} style={{ background: color }} />)} More</span>
    </div>
  </>
}

export default function ProfileActivity({ platform, onClose }) {
  const dialog = useRef(null)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ status: 'loading' })
  const profile = profiles[platform]
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    setResult({ status: 'loading' })
    fetch('/api/activity?platform=' + platform, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Unavailable'); return response.json() })
      .then(data => {
        if (!Array.isArray(data.days) || !data.days.length) throw new Error('Empty calendar')
        setResult({ status: 'ready', data })
      })
      .catch(() => { if (!controller.signal.aborted) setResult({ status: 'error' }) })
    return () => controller.abort()
  }, [platform, attempt])
  const days = useMemo(() => result.status === 'ready' ? calendarDays(result.data.days, platform) : [], [result, platform])
  const activeDays = days.filter(day => day.level > 0).length
  return <dialog ref={dialog} className="profile-activity-dialog" aria-labelledby="activity-title"
    onClose={onClose} onKeyDown={event => event.stopPropagation()}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
    <div className="profile-activity-inner">
      <button className="icon-button activity-close" type="button" aria-label="Close activity preview" onClick={() => dialog.current?.close()}><X size={18} /></button>
      <p className="activity-kicker">Coding activity</p>
      <h2 id="activity-title">{profile.name}</h2>
      <p className="activity-subtitle">Public activity over the past year</p>
      {result.status === 'loading' && <p className="activity-message" role="status">Loading activity…</p>}
      {result.status === 'error' && <div className="activity-message" role="status">
        <p>Activity could not be loaded right now.</p>
        <button type="button" onClick={() => setAttempt(value => value + 1)}><RotateCcw size={15} /> Retry</button>
      </div>}
      {result.status === 'ready' && <>
        <p className="activity-stat"><strong>{activeDays}</strong> active days</p>
        <Heatmap days={days} unit={profile.unit} />
      </>}
      <a className="activity-profile-link" href={profile.url} target="_blank" rel="noopener noreferrer">
        Open {profile.name} profile <ArrowUpRight size={16} />
      </a>
    </div>
  </dialog>
}
