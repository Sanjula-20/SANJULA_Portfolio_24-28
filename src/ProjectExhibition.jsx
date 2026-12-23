import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { FrostedFolderLookbook } from '@/components/ui/frosted-folder-lookbook'
import { projects } from './content'

const ToyboxDriveWorld = lazy(() => import('@/components/ui/toybox-drive-world'))

function SelectedWorkScene() {
  const host = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!host.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { rootMargin: '120px' })
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [])
  return <div className="selected-work-scene" ref={host} aria-hidden="true" inert>
    <div className="selected-work-world">
      {visible && <Suspense fallback={null}>
        <ToyboxDriveWorld height="100%" name="Selected Works" cta={false} />
      </Suspense>}
    </div>
  </div>
}

const sheets = projects.map(project => ({
  image: project.screenshots[0]?.src,
  alt: project.screenshots[0]?.alt || project.name + ' screenshot',
  title: project.name,
}))

export default function ProjectExhibition({ onChoose, backFocus }) {
  const [returnIndex] = useState(() => backFocus.current)
  useEffect(() => { backFocus.current = null }, [backFocus])
  return <div className="projects-layout">
  <SelectedWorkScene />
  <header className="selected-work-heading">
    <span className="selected-work-kicker">Project collection</span>
    <h2 id="selected-work-title"><span>Selected</span>{' '}<span>Works</span></h2>
    <svg className="selected-work-flourish" viewBox="0 0 320 34" fill="none" aria-hidden="true">
      <path d="M3 24C62 2 158 1 232 12C278 19 300 18 317 5M54 30C116 15 204 17 262 22" />
    </svg>
  </header>
  <section className="exhibition project-folder-stage" aria-label="Project folder">
    <FrostedFolderLookbook
      title="Projects"
      subtitle="Selected works"
      footer="Six case studies"
      wordmark="Sanjula"
      sheets={sheets}
      defaultOpen={returnIndex !== null}
      initialFocusIndex={returnIndex ?? undefined}
      onSheetSelect={onChoose}
      openLabel="Open project folder"
      closeLabel="Close project folder"
      tint="#8bb9cf"
      paper="#f1f8fc"
      background="transparent"
      height="100%"
    />
  </section>
  </div>
}
