import { ArrowLeft, ArrowUpRight, BookOpen, BriefcaseBusiness, GraduationCap, Grip, ScrollText, Minus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { certificates, education, experience } from './archive-data'
import './vintage-archive.css'

const folders = [
  { id: 'competitions', label: 'Hackathons & Competitions', Icon: ScrollText },
  { id: 'online', label: 'Online Certifications', Icon: BookOpen },
]

const rect = element => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { left, top, width, height }
}

function readingBounds() {
  const width = Math.min(innerWidth - 24, 920)
  const height = Math.floor(Math.min(innerHeight * .68, 690))
  return { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height }
}

function inside(point, bounds) {
  return bounds && point.x >= bounds.left && point.x <= bounds.left + bounds.width &&
    point.y >= bounds.top && point.y <= bounds.top + bounds.height
}

export function CertificateArchive() {
  const [folder, setFolder] = useState(null)
  const [reader, setReader] = useState(null)
  const [loosePaper, setLoosePaper] = useState(null)
  const [destination, setDestination] = useState(null)
  const [returning, setReturning] = useState(false)
  const folderNodes = useRef({})
  const fileNodes = useRef({})
  const readerNode = useRef(null)
  const minimize = useRef(null)
  const gesture = useRef(null)
  const ignoreClick = useRef(false)
  const reduced = useReducedMotion()
  const active = folders.find(item => item.id === folder)
  const entries = certificates.filter(item => item.folder === folder)

  useEffect(() => {
    if (!reader || !returning) return
    const id = reader.item.id
    let frame
    let attempts = 0
    function findOrigin() {
      const origin = fileNodes.current[id]
      if (!origin && attempts++ < 45) {
        frame = requestAnimationFrame(findOrigin)
        return
      }
      const target = origin || folderNodes.current[reader.item.folder]
      target?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      if (reduced || !target) {
        setReader(null)
        setReturning(false)
        origin?.focus({ preventScroll: true })
        return
      }
      setReader(current => ({ ...current, bounds: rect(target), phase: 'closing' }))
    }
    frame = requestAnimationFrame(findOrigin)
    return () => cancelAnimationFrame(frame)
  }, [returning, reader?.item.id, reduced])

  useEffect(() => {
    if (!reader) return
    function escape(event) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      returnFile()
    }
    document.addEventListener('keydown', escape, true)
    return () => document.removeEventListener('keydown', escape, true)
  }, [reader?.item.id, returning])

  useEffect(() => {
    if (reader?.item.id) minimize.current?.focus({ preventScroll: true })
  }, [reader?.item.id])

  useEffect(() => {
    function fitReader() {
      setReader(current => current && current.phase !== 'closing' ? { ...current, bounds: readingBounds() } : current)
    }
    window.addEventListener('resize', fitReader)
    return () => window.removeEventListener('resize', fitReader)
  }, [])

  useEffect(() => {
    if (reader?.phase !== 'opening' && reader?.phase !== 'closing') return
    const timer = setTimeout(() => {
      if (reader.phase === 'closing') {
        fileNodes.current[reader.item.id]?.focus({ preventScroll: true })
        setReader(null)
        setReturning(false)
      } else {
        setReader(current => current && { ...current, phase: 'open' })
      }
    }, reduced ? 0 : 430)
    return () => clearTimeout(timer)
  }, [reader?.item.id, reader?.phase, reduced])

  function openFile(item, from) {
    if (returning) return
    setReader({ item, from, bounds: readingBounds(), phase: 'opening' })
  }

  function returnFile() {
    if (!reader || returning) return
    setDestination(null)
    setFolder(reader.item.folder)
    setReturning(true)
  }

  function startDrag(event, item, origin, kind) {
    if (event.button !== 0 || !event.isPrimary || returning || gesture.current) return
    if (kind === 'reader' && event.target.closest('button, a')) return
    ignoreClick.current = false
    const bounds = rect(origin)
    gesture.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, item, bounds, kind, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event) {
    const g = gesture.current
    if (g?.id !== event.pointerId) return
    const dx = event.clientX - g.startX
    const dy = event.clientY - g.startY
    if (!g.moved && Math.hypot(dx, dy) < 7) return
    g.moved = true
    const bounds = { ...g.bounds, left: g.bounds.left + dx, top: g.bounds.top + dy }
    if (g.kind === 'file') {
      ignoreClick.current = true
      setLoosePaper({ item: g.item, bounds })
      return
    }
    bounds.left = Math.max(125 - bounds.width, Math.min(innerWidth - 125, bounds.left))
    bounds.top = Math.max(0, Math.min(innerHeight - 54, bounds.top))
    const target = folderNodes.current[g.item.folder]
    setDestination(target && inside({ x: event.clientX, y: event.clientY }, rect(target)) ? g.item.folder : null)
    setReader(current => current && { ...current, bounds, phase: 'moving' })
  }

  function endDrag(event, cancelled = false) {
    const g = gesture.current
    if (g?.id !== event.pointerId) return
    gesture.current = null
    if (!g.moved) return
    const point = { x: event.clientX, y: event.clientY }
    if (g.kind === 'file') {
      setLoosePaper(null)
      if (!cancelled && inside(point, readingBounds())) {
        openFile(g.item, { ...g.bounds, left: g.bounds.left + point.x - g.startX, top: g.bounds.top + point.y - g.startY })
      }
      return
    }
    const target = folderNodes.current[g.item.folder]
    if (!cancelled && target && inside(point, rect(target))) returnFile()
    else {
      setDestination(null)
      setReader(current => current && { ...current, phase: 'open' })
    }
  }

  const tracking = {
    onPointerMove: moveDrag,
    onPointerUp: event => endDrag(event),
    onPointerCancel: event => endDrag(event, true),
    onLostPointerCapture: event => endDrag(event, true),
  }

  return <section className="archive-section" data-reading={Boolean(reader)} aria-labelledby="archive-heading">
    <header className="archive-heading">
      <div className="eyebrow"><span /> Certificate archive</div>
      <h1 id="archive-heading">Certifications</h1>
    </header>
    <div className="archive-folders">
      {folders.map(({ id, label, Icon }) => <button key={id} type="button" className="archive-folder"
        ref={node => { folderNodes.current[id] = node }} data-drop-active={destination === id}
        data-origin-folder={reader?.item.folder === id} aria-expanded={folder === id}
        onClick={() => setFolder(folder === id ? null : id)}>
        <span className="folder-back" aria-hidden="true" />
        <span className="folder-paper" aria-hidden="true" />
        <span className="folder-cover"><Icon size={24} aria-hidden="true" /><span>{label}</span></span>
      </button>)}
    </div>
    <AnimatePresence mode="wait" initial={false}>
      {active && <motion.section className="certificate-browser" key={folder} aria-label={active.label}
        initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : .22 }}>
        <div className="certificate-browser-heading"><h2>{active.label}</h2>
          <button className="text-button" onClick={() => setFolder(null)}><ArrowLeft size={15} /> Close folder</button>
        </div>
        <div className="certificate-grid">
          {entries.map(item => <article className="certificate-file" key={item.id}
            data-carrying={loosePaper?.item.id === item.id || reader?.item.id === item.id}>
            <button type="button" className="certificate-thumb" aria-label={'View ' + item.title}
              ref={node => { fileNodes.current[item.id] = node }} {...tracking}
              onPointerDown={event => {
                if (event.pointerType === 'mouse') startDrag(event, item, event.currentTarget, 'file')
                else ignoreClick.current = false
              }}
              onClick={event => {
                if (event.detail && ignoreClick.current) { ignoreClick.current = false; return }
                openFile(item, rect(event.currentTarget))
              }}>
              <img src={item.thumb} loading="lazy" alt="" draggable="false" />
              <span>{item.title}<ArrowUpRight size={14} aria-hidden="true" /></span>
            </button>
            <button type="button" className="certificate-grip" aria-label={'Drag or open ' + item.title}
              title="Drag toward the centre to open" {...tracking}
              onPointerDown={event => startDrag(event, item, fileNodes.current[item.id], 'file')}
              onClick={event => {
                if (event.detail && ignoreClick.current) { ignoreClick.current = false; return }
                openFile(item, rect(fileNodes.current[item.id]))
              }}><Grip size={17} aria-hidden="true" /></button>
          </article>)}
        </div>
      </motion.section>}
    </AnimatePresence>
    {loosePaper && createPortal(<div className="certificate-drag-paper" aria-hidden="true" style={loosePaper.bounds}>
      <img src={loosePaper.item.thumb} alt="" draggable="false" />
    </div>, document.body)}
    {reader && createPortal(<motion.section key={reader.item.id} ref={readerNode}
      className="certificate-reader" data-phase={reader.phase} role="dialog" aria-label={reader.item.title}
      style={{
        '--reader-left-clip': Math.max(0, -reader.bounds.left) + 'px',
        '--reader-right-clip': Math.max(0, reader.bounds.left + reader.bounds.width - innerWidth) + 'px',
      }}
      initial={reduced ? false : { ...reader.from, rotate: -4 }}
      animate={{ ...reader.bounds, rotate: reader.phase === 'moving' ? -2 : 0 }}
      transition={{ duration: reduced || reader.phase === 'moving' ? 0 : .4, ease: [.22, 1, .36, 1] }}
      {...tracking} onPointerDown={event => startDrag(event, reader.item, readerNode.current, 'reader')}>
      <header><h2>{reader.item.title}</h2>
        <button type="button" ref={minimize} className="certificate-minimize" aria-label="Minimize certificate"
          onClick={returnFile}><Minus size={19} /></button>
      </header>
      <img src={reader.item.image} alt={'Certificate for ' + reader.item.title} draggable="false" />
      <footer><span>Drag back to {folders.find(item => item.id === reader.item.folder).label}</span>
        <a href={reader.item.original} target="_blank" rel="noreferrer">Open original in Drive <ArrowUpRight size={15} /></a>
      </footer>
    </motion.section>, document.body)}
  </section>
}

export function EducationArchive({ open, go }) {
  return <div className="content education-archive">
    <div className="eyebrow"><span /> Academic record</div>
    <h1 className="section-title">Education</h1>
    <article className="academic-paper">
      <GraduationCap size={25} aria-hidden="true" />
      <h2>{education.school}</h2>
      <p>{education.location}</p>
      <p>{education.degree} · Expected {education.graduation}</p>
      <ul className="academic-history">
        {education.prior.map(([level, school, score]) => <li key={level}><strong>{level} · {score}</strong><span>{school}</span></li>)}
      </ul>
      <div className="actions">
        <button className="button secondary" onClick={() => open('cgpa')}>Academic record</button>
        <button className="text-button" onClick={() => go('certifications')}>View certificates <ArrowUpRight size={15} /></button>
      </div>
    </article>
  </div>
}

export function ExperienceArchive() {
  return <div className="content experience-archive">
    <div className="eyebrow"><span /> Work and collaboration</div>
    <h1 className="section-title">Experience</h1>
    <div className="experience-ledger">
      {experience.map(item => <article key={item.title}>
        <BriefcaseBusiness size={17} aria-hidden="true" />
        <div><h2>{item.title}</h2><p>{item.detail}</p>
          {item.original && <a className="text-button" href={item.original} target="_blank" rel="noreferrer">View evidence <ArrowUpRight size={14} /></a>}
        </div>
      </article>)}
    </div>
  </div>
}
