import { ArrowUpRight, BriefcaseBusiness, GraduationCap } from 'lucide-react'
import { education, experience } from './archive-data'
import './career-timeline.css'

export default function CareerTimeline({ go, open }) {
  return <article className="career-timeline" aria-labelledby="career-title" tabIndex={0}>
    <div className="career-inner">
      <header className="career-heading">
        <p className="career-kicker">Work & academic journey</p>
        <h1 id="career-title">Experience & Education</h1>
        <p>My internships and academic milestones, together in one timeline.</p>
      </header>
      <div className="career-columns">
        <section className="career-column" aria-labelledby="career-work">
          <h2 id="career-work"><BriefcaseBusiness size={22} /> Experience</h2>
          <div className="career-line">{experience.map(item => <article className="career-entry" key={item.title}>
            <p className="career-date">{item.detail.split(' · ')[0]}</p>
            <h3>{item.title.split(' · ')[0]}</h3>
            <p className="career-place">{item.title.split(' · ')[1]}</p>
            <p>{item.detail.split(' · ').slice(1).join(' · ')}</p>
            {item.original && <a className="career-link" href={item.original} target="_blank" rel="noreferrer">View evidence <ArrowUpRight size={15} /></a>}
          </article>)}</div>
        </section>
        <section className="career-column" aria-labelledby="career-study">
          <h2 id="career-study"><GraduationCap size={24} /> Education</h2>
          <div className="career-line">
            <article className="career-entry">
              <p className="career-date">Expected {education.graduation}</p>
              <h3>{education.degree}</h3>
              <p className="career-place">{education.school} · {education.location}</p>
              <p className="career-score">CGPA 9.05 / 10</p>
            </article>
            {education.prior.map(([level, school, score]) => <article className="career-entry" key={level}>
              <p className="career-date">{score}</p><h3>{level}</h3><p className="career-place">{school}</p>
            </article>)}
          </div>
          <button className="button secondary career-certificates" type="button" onClick={() => go('certifications')}>
            View certificates <ArrowUpRight size={16} />
          </button>
        </section>
      </div>
    </div>
  </article>
}
