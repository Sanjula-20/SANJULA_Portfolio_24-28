import { achievements, email, github, linkedin, projects, skills } from './content'
import { education, experience } from './archive-data'
import './resume-sheet.css'

export default function ResumeSheet() {
  return <article className="resume-sheet" aria-label="Printable portfolio resume">
    <header>
      <h1>Sanjula S</h1>
      <p>Computer Science and Engineering · Software Developer</p>
      <p><a href={'mailto:' + email}>{email}</a> · <a href={github}>GitHub</a> · <a href={linkedin}>LinkedIn</a></p>
    </header>
    <section>
      <h2>Education</h2>
      <h3>{education.degree}</h3>
      <p>{education.school} · {education.location} · Expected {education.graduation}</p>
      <p>CGPA 9.05 / 10</p>
      {education.prior.map(([level, school, score]) => <p key={level}>{level} · {school} · {score}</p>)}
    </section>
    <section>
      <h2>Experience</h2>
      {experience.map(item => <div className="resume-entry" key={item.title}>
        <h3>{item.title}</h3><p>{item.detail}</p>
      </div>)}
    </section>
    <section>
      <h2>Technical skills</h2>
      {Object.entries(skills).map(([category, items]) => <p key={category}><strong>{category}</strong> · {items.join(', ')}</p>)}
    </section>
    <section>
      <h2>Selected projects</h2>
      {projects.map(project => <div className="resume-entry" key={project.id}>
        <h3>{project.name}</h3>
        <p>{project.summary}</p>
        <p><strong>Stack</strong> · {project.stack.join(', ')}</p>
      </div>)}
    </section>
    <section>
      <h2>Achievements</h2>
      {achievements.map(([title, result]) => <p key={title}><strong>{title}</strong> · {result}</p>)}
    </section>
  </article>
}
