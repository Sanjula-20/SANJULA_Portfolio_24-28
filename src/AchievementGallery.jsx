import { useRef } from 'react'
import { ArrowUpRight, Award, BookOpen, Medal, Trophy } from 'lucide-react'
import { achievements, certificateImages } from './content'
import './achievement-gallery.css'

const artIcons = [Trophy, Award, Medal]

export default function AchievementGallery({ index, setIndex, go, open }) {
  const buttons = useRef([])
  const [name, recognition, description, project] = achievements[index]

  function handleKeys(event, position) {
    const keys = {
      ArrowRight: (position + 1) % achievements.length,
      ArrowDown: (position + 1) % achievements.length,
      ArrowLeft: (position + achievements.length - 1) % achievements.length,
      ArrowUp: (position + achievements.length - 1) % achievements.length,
      Home: 0,
      End: achievements.length - 1,
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    const next = keys[event.key]
    setIndex(next)
    buttons.current[next]?.focus()
  }

  return <article className="achievement-gallery" aria-labelledby="achievement-title">
    <header className="achievement-heading">
      <p className="achievement-kicker">Recognition · Portfolio archive</p>
      <h1 id="achievement-title">Achievements</h1>
      <p>Explore the competitions, certificates and milestones behind my work.</p>
    </header>
    <div className="award-accordion" aria-label="Explore achievements">
      {achievements.map(([title, result], position) => {
        const active = index === position
        const image = certificateImages[title]
        const Icon = artIcons[position % artIcons.length]
        return <button
          key={title}
          ref={element => { buttons.current[position] = element }}
          type="button"
          className={'award-card' + (active ? ' is-active' : '')}
          aria-pressed={active}
          aria-label={title + ' · ' + result}
          onMouseEnter={() => setIndex(position)}
          onFocus={() => setIndex(position)}
          onClick={() => setIndex(position)}
          onKeyDown={event => handleKeys(event, position)}
        >
          <span className="award-art" aria-hidden="true">
            <span className="award-seal"><Icon strokeWidth={1.2} /></span>
            {image && <img src={image} alt="" />}
          </span>
          <span className="award-shade" aria-hidden="true" />
          <span className="award-number">{String(position + 1).padStart(2, '0')}</span>
          <span className="award-vertical">{title}</span>
          <span className="award-caption">
            <span className="award-result">{result}</span>
            <strong>{title}</strong>
          </span>
        </button>
      })}
    </div>
    <section className="award-details" aria-label="Selected achievement">
      <div aria-live="polite">
        <p className="achievement-kicker">{recognition}</p>
        <h2>{name}</h2>
        <p>{description}</p>
      </div>
      <div className="award-actions">
        <button type="button" className="button secondary" onClick={() => open('certificate')}>
          <BookOpen size={16} /> Certificate details
        </button>
        {project && <button type="button" className="button secondary" onClick={() => go('projects/' + project)}>
          View project <ArrowUpRight size={16} />
        </button>}
      </div>
    </section>
  </article>
}
