import { useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Layers3, X } from 'lucide-react'
import './project-gallery.css'

export default function ProjectGallery({ project }) {
  const [selected, setSelected] = useState(0)
  const dialog = useRef(null)
  const shots = project.screenshots || []
  const isMap = selected === shots.length
  const shot = shots[selected]
  const previewIndex = shots.length > 1 && !isMap ? (selected === 0 ? 1 : 0) : -1
  const preview = shots[previewIndex]
  const count = shots.length + 1
  const move = offset => setSelected(value => (value + offset + count) % count)

  const featureMap = <div className="project-feature-map">
    <span className="feature-map-label">Feature map</span>
    <strong>{project.name}</strong>
    <div className="feature-map-nodes">
      {project.features.map((feature, index) => <span key={feature}><b>{String(index + 1).padStart(2, '0')}</b>{feature}</span>)}
    </div>
  </div>

  return <figure className="case-gallery project-gallery" style={{ '--project-tint': project.color }}>
    <div className={'project-gallery-stage' + (preview ? ' has-preview' : '')}>
      {isMap ? featureMap : <button type="button" className="project-shot-button" onClick={() => dialog.current?.showModal()}
        aria-label={'Expand ' + shot?.label}>
        <img src={shot?.src} alt={shot?.label || ''} />
        <span className="shot-expand"><Expand size={16} /></span>
      </button>}
      {preview && <button type="button" className="project-inset-preview" onClick={() => setSelected(previewIndex)}
        aria-label={'Show ' + preview.label}>
        <img src={preview.src} alt="" />
        <span>Alternate view</span>
      </button>}
    </div>
    <figcaption className="project-gallery-caption">
      <span>{isMap ? 'Project features' : shot?.label}</span>
      <span className="project-gallery-count">{String(selected + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
    </figcaption>
    <div className="project-thumbnails" aria-label="Project gallery views">
      {shots.map((item, index) => <button type="button" key={item.src} aria-label={item.label}
        aria-pressed={selected === index} onClick={() => setSelected(index)}>
        <img src={item.src} alt="" /><span>{String(index + 1).padStart(2, '0')}</span>
      </button>)}
      <button type="button" className="map-thumbnail" aria-label="Feature map" aria-pressed={isMap} onClick={() => setSelected(shots.length)}>
        <Layers3 size={20} /><span>Map</span>
      </button>
    </div>
    <dialog ref={dialog} className="project-shot-dialog" onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close()
    }} onKeyDown={event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    }}>
      <div className="shot-dialog-content">
        <header><strong>{isMap ? 'Feature map' : shot?.label}</strong>
          <button type="button" aria-label="Close gallery" onClick={() => dialog.current?.close()}><X size={18} /></button>
        </header>
        {isMap ? featureMap : <img src={shot?.src} alt={shot?.label || ''} />}
        <footer>
          <button type="button" aria-label="Previous view" onClick={() => move(-1)}><ChevronLeft size={18} /></button>
          <span>{selected + 1} / {count}</span>
          <button type="button" aria-label="Next view" onClick={() => move(1)}><ChevronRight size={18} /></button>
          {!isMap && <a href={shot?.src} target="_blank" rel="noreferrer">Open original <ArrowUpRight size={15} /></a>}
        </footer>
      </div>
    </dialog>
  </figure>
}
