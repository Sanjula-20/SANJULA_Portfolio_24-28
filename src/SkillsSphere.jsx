import { useRef } from 'react'
import { Layers3, X } from 'lucide-react'
import { ClosingTiles } from '@/components/ui/closing-tiles-sphere'
import { skills } from './content'
import SkillsExhibition from './SkillsExhibition'

const colors = ['#245b78', '#385a83', '#226c72', '#52638b', '#386d86', '#515d83', '#28747e']
const escapeXml = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char])
const tiles = Object.entries(skills).flatMap(([category, names], index) => names.map(name => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
    <rect width="480" height="360" rx="24" fill="${colors[index % colors.length]}"/>
    <circle cx="410" cy="38" r="120" fill="#fff" opacity=".07"/>
    <path d="M0 290L480 210V360H0Z" fill="#fff" opacity=".06"/>
    <text x="32" y="65" fill="#d6f1fa" font-family="sans-serif" font-size="21" letter-spacing="3">${escapeXml(category.toUpperCase())}</text>
    <text x="32" y="205" fill="#fff" font-family="sans-serif" font-size="48" font-weight="700">${escapeXml(name)}</text>
    <path d="M32 240H160" stroke="#b3e4ef" stroke-width="5"/>
  </svg>`
  return { src: 'data:image/svg+xml,' + encodeURIComponent(svg), title: name, tag: category }
}))

export default function SkillsSphere({ go }) {
  const dialog = useRef(null)
  return <div className="skills-sphere">
    <ClosingTiles title="Skills toolkit" ctaLabel="Browse skills" ctaSub="Explore the toolkit"
      tiles={tiles} rows={6} fill={.78} height="100%" background="transparent"
      avatar={<Layers3 size={30} color="#bce5f2" />}
      onCtaClick={() => dialog.current?.showModal()} />
    <dialog ref={dialog} className="overlay sphere-skills-dialog" aria-label="Skills toolkit" onKeyDown={event => event.stopPropagation()}>
      <button className="icon-button sphere-close" aria-label="Close skills toolkit" onClick={() => dialog.current?.close()}><X size={19} /></button>
      <SkillsExhibition go={path => { dialog.current?.close(); go(path) }} />
    </dialog>
  </div>
}
