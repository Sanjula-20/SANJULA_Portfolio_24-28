import { ArrowUpRight, RotateCcw, ScanText, Workflow, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { projects, skillrackProfile, skills } from './content'
import { Brand } from './views'
import './skills-exhibition.css'

const logos = { 'VS Code': 'vscode.svg', Java: 'java.svg', 'Power BI': 'powerbi.svg', XGBoost: 'xgboost.png' }
const concepts = { OCR: ScanText, 'REST APIs': Workflow }
const accents = {
  C: '#809cff', 'C++': '#7ab7ff', Java: '#ffa677', Python: '#ffda78', HTML: '#ff9879', CSS: '#aa8bff',
  JavaScript: '#f4df67', React: '#78e6ff', Vite: '#bf9cff', 'Tailwind CSS': '#64e3eb', 'Node.js': '#99df8e',
  MongoDB: '#82e3ac', MySQL: '#7dbee5', PostgreSQL: '#a0baf9', Flutter: '#80dbff', Dart: '#61baff',
  Kotlin: '#d69dff', TensorFlow: '#ffad68', PyTorch: '#ff9d86', Docker: '#85b9ff', Figma: '#ffb1ca',
}

function SkillLogo({ name, size }) {
  const Concept = concepts[name]
  if (Concept) return <Concept size={size} aria-hidden="true" />
  if (logos[name]) return <img src={'/assets/skills/' + logos[name]} width={size} height={size} alt="" draggable="false" />
  return <Brand name={name} size={size} />
}

const groups = Object.entries(skills)

export default function SkillsExhibition({ go }) {
  const [openedRows, setOpenedRows] = useState([])
  const [selected, setSelected] = useState(null)
  const tear = useRef(null)
  const tearMoved = useRef(false)
  const rows = useRef(null)
  const dialog = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const matches = selected ? projects.filter(project => project.stack.includes(selected)) : []

  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [selected])

  function openSkill(name) {
    if (projects.some(project => project.stack.includes(name))) setSelected(name)
  }

  function openRow(group, index) {
    setOpenedRows(current => current.includes(group) ? current : [...current, group])
    requestAnimationFrame(() => rows.current?.querySelector('#skill-row-' + index + ' button')?.focus())
  }

  function startTear(event) {
    if (!event.isPrimary || event.button !== 0) return
    tearMoved.current = false
    tear.current = { id: event.pointerId, x: event.clientX }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function tearDistance(event, start) {
    return (event.clientX - start) / Math.max(42, event.currentTarget.offsetWidth * .48)
  }

  function moveTear(event) {
    const gesture = tear.current
    if (gesture?.id !== event.pointerId) return
    if (Math.abs(event.clientX - gesture.x) > 6) tearMoved.current = true
    const progress = Math.max(0, Math.min(1, tearDistance(event, gesture.x)))
    event.currentTarget.parentElement.style.setProperty('--tear', progress)
  }

  function finishTear(event, group, index) {
    const gesture = tear.current
    if (gesture?.id !== event.pointerId) return
    tear.current = null
    if (event.type === 'pointerup' && tearDistance(event, gesture.x) >= 1) {
      openRow(group, index)
    } else {
      event.currentTarget.parentElement.style.removeProperty('--tear')
    }
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveCoin(event) {
    const gesture = drag.current
    if (gesture?.pointerId !== event.pointerId) return
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!gesture.moved && Math.hypot(dx, dy) < 7) return
    gesture.moved = true
    event.currentTarget.dataset.dragging = 'true'
    event.currentTarget.style.setProperty('--drag-x', dx + 'px')
    event.currentTarget.style.setProperty('--drag-y', dy + 'px')
  }

  function endDrag(event, name) {
    const gesture = drag.current
    if (gesture?.pointerId !== event.pointerId) return
    drag.current = null
    suppressClick.current = gesture.moved
    delete event.currentTarget.dataset.dragging
    event.currentTarget.style.removeProperty('--drag-x')
    event.currentTarget.style.removeProperty('--drag-y')
    if (!gesture.moved || event.type !== 'pointerup') return
    const { left, right, top, bottom } = event.currentTarget.closest('.skill-token-row').getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      openSkill(name)
    }
  }

  return <section className="skills-exhibition" aria-labelledby="skills-title">
    <header className="skill-picker">
      <h1 id="skills-title">Skills <span>toolkit.</span></h1>
      <p>Pull a dot to the right to tear open its row, or tap it. Open a skill to see where I’ve used it.</p>
      {openedRows.length > 0 && <button type="button" className="skill-repack" onClick={() => {
        rows.current?.querySelectorAll('.parcel-channel').forEach(channel => channel.style.removeProperty('--tear'))
        setOpenedRows([])
        requestAnimationFrame(() => rows.current?.querySelector('.parcel-strip')?.focus())
      }}><RotateCcw size={15} aria-hidden="true" /> Repack box</button>}
    </header>
    <div className="skill-parcel" ref={rows}>
      <span className="parcel-lid-fold" aria-hidden="true" />
      {groups.map(([group, names], index) => {
        const open = openedRows.includes(group)
        const rowId = 'skill-row-' + index
        return <div className="parcel-row" key={group} data-open={open}>
          <div className="parcel-channel">
            <span className="parcel-cover" aria-hidden="true" />
            <span className="parcel-torn-edge" aria-hidden="true" />
            {!open && <button type="button" className="parcel-strip" aria-label={'Tear open ' + group} aria-expanded={false}
            aria-controls={rowId} onPointerDown={startTear} onPointerMove={moveTear}
            onPointerUp={event => finishTear(event, group, index)} onPointerCancel={finishTear}
            onLostPointerCapture={finishTear}
            onClick={event => { if (event.detail === 0 || !tearMoved.current) openRow(group, index) }}>
            <span className="parcel-perforation" aria-hidden="true" />
            <span className="parcel-dot" aria-hidden="true" />
            <span className="parcel-label">{group}</span>
          </button>}
          <div id={rowId} className="skill-token-row" role="group" aria-label={group} hidden={!open}>
            {open && names.map((name, position) => {
              const linked = projects.some(project => project.stack.includes(name))
              return <button key={name} type="button" className="skill-coin"
              style={{ '--coin-index': position, '--coin-color': accents[name] ?? '#dbb283' }}
              disabled={!linked} aria-label={linked ? name : name + ' · No linked project'}
              title={linked ? name : name + ' · No linked project'} aria-haspopup={linked ? 'dialog' : undefined}
              onPointerDown={startDrag} onPointerMove={moveCoin}
              onPointerUp={event => endDrag(event, name)} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
              onClick={event => {
                if (event.detail === 0 || !suppressClick.current) openSkill(name)
                suppressClick.current = false
              }}>
              <span className="skill-token-face"><SkillLogo name={name} size={24} /></span>
            </button>
            })}
          </div>
          </div>
        </div>
      })}
    </div>
    {selected && <dialog ref={dialog} className="overlay skill-work-dialog" aria-labelledby="skill-work-title"
      onKeyDown={event => event.stopPropagation()} onClose={() => setSelected(null)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
      <div className="skill-work-inner">
        <button type="button" className="icon-button skill-work-close" aria-label="Close skill details" onClick={() => dialog.current.close()}><X size={19} /></button>
        <div className="skill-work-icon" style={{ color: accents[selected] ?? 'var(--accent)' }}><SkillLogo name={selected} size={44} /></div>
        <h2 id="skill-work-title">{selected} in my work</h2>
        <ul>{matches.map(project => <li key={project.id}>
          <button type="button" onClick={() => { dialog.current.close(); go('projects/' + project.id) }}>
            {project.name}<ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </li>)}</ul>
        {selected === 'Python' && <a className="text-button" href={skillrackProfile} target="_blank" rel="noopener noreferrer">Skillrack profile <ArrowUpRight size={15} /></a>}
      </div>
    </dialog>}
  </section>
}
