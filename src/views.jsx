import { Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react'
import { SiC, SiCplusplus, SiPython, SiHtml5, SiCss, SiJavascript, SiReact, SiVite, SiTailwindcss, SiNodedotjs, SiExpress, SiJsonwebtokens, SiMongodb, SiMysql, SiPostgresql, SiFlutter, SiDart, SiKotlin, SiTensorflow, SiPytorch, SiOpencv, SiGit, SiGithub, SiLeetcode, SiDocker, SiPostman, SiFigma, SiExpo, SiNestjs, SiTypescript, SiPrisma, SiSequelize, SiOpenjdk } from '@icons-pack/react-simple-icons'
import { useEffect, useRef, useState } from 'react'
import ProjectGallery from './ProjectGallery'
import { achievements, milestones, projects, resume, resumePreview } from './content'

const brands = {
  "C": SiC,
  "C++": SiCplusplus,
  "Python": SiPython,
  "HTML": SiHtml5,
  "CSS": SiCss,
  "JavaScript": SiJavascript,
  "React": SiReact,
  "Vite": SiVite,
  "Tailwind CSS": SiTailwindcss,
  "Node.js": SiNodedotjs,
  "Express.js": SiExpress,
  "JWT": SiJsonwebtokens,
  "MongoDB": SiMongodb,
  "MySQL": SiMysql,
  "PostgreSQL": SiPostgresql,
  "Flutter": SiFlutter,
  "Dart": SiDart,
  "Kotlin": SiKotlin,
  "TensorFlow": SiTensorflow,
  "PyTorch": SiPytorch,
  "OpenCV": SiOpencv,
  "Git": SiGit,
  "GitHub": SiGithub,
  "LeetCode": SiLeetcode,
  "Docker": SiDocker,
  "Postman": SiPostman,
  "Figma": SiFigma,
  "React Native": SiReact,
  "Expo": SiExpo,
  "NestJS": SiNestjs,
  "TypeScript": SiTypescript,
  "Prisma": SiPrisma,
  "Sequelize": SiSequelize,
  "Java": SiOpenjdk,
}

export function Brand({ name, size = 22 }) {
  const Icon = brands[name]
  return Icon ? <Icon size={size} aria-hidden="true" /> : <span className="tech-abbr" aria-hidden="true">{name.split(/\s+/).map(word => word.slice(0, 2)).join('').slice(0, 4)}</span>
}

export function SectionHeading({ number, label, title, children }) {
  return <><div className="eyebrow"><span />{number} / {label}</div><h1 className="section-title">{title}</h1>{children}</>
}

export function External({ href, children, className = 'button secondary' }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}<ArrowUpRight size={15} /></a>
}

export function Sequence({ count, index, setIndex, label }) {
  const wrap = next => setIndex((next + count) % count)
  return <div className="sequence" aria-label={label}>
    <button className="icon-button" aria-label={'Previous ' + label} onClick={() => wrap(index - 1)}><ArrowLeft size={16} /></button>
    <span className="mono">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
    <button className="icon-button" aria-label={'Next ' + label} onClick={() => wrap(index + 1)}><ArrowRight size={16} /></button>
  </div>
}

const caseTabs = ['Overview', 'Approach', 'Features', 'System']

export function CaseStudy({ project, tab, setTab, go, reduced }) {
  const heading = useRef(null)
  const index = projects.indexOf(project)
  const nextProject = offset => go('projects/' + projects[(index + offset + projects.length) % projects.length].id)

  useEffect(() => { heading.current?.focus() }, [])

  return <section className="case-exhibit" aria-labelledby="case-heading">
    <header className="case-top">
      <button className="text-button back" onClick={() => go('projects')}><ArrowLeft size={17} /> Back</button>
      <div className="case-switch">
        <button className="icon-button" aria-label="Previous project" onClick={() => nextProject(-1)}><ChevronLeft size={18} /></button>
        <span className="mono">{String(index + 1).padStart(2, '0')} / 06</span>
        <button className="icon-button" aria-label="Next project" onClick={() => nextProject(1)}><ChevronRight size={18} /></button>
      </div>
    </header>
    <div className="case-layout" data-chapter={tab}>
      <div className="case-story">
        <div className="eyebrow"><span />{project.type}</div>
        <h1 className="section-title" id="case-heading" ref={heading} tabIndex={-1}>{project.name}</h1>
        <div role="group" aria-label="Case study chapters" className="tabs">{caseTabs.map((name, i) =>
          <button key={name} aria-pressed={i === tab} onClick={() => setTab(i)}>{name}</button>
        )}</div>
    <div className="case-chapter" key={tab}>
      {tab === 0 && <><div className="status-tag">{project.status}</div><p>{project.summary}</p>
        <h2>My contribution</h2><p>{project.contribution}</p></>}
      {tab === 1 && <><h2>Problem</h2><p>{project.problem}</p><h2>Solution</h2><p>{project.solution}</p></>}
      {tab === 2 && <ul className="feature-list">{project.features.map(feature => <li key={feature}><Activity size={15} />{feature}</li>)}</ul>}
      {tab === 3 && <>
        <div className="architecture" aria-label="System architecture">
          {project.architecture.map((row, i) => <div key={i} className="architecture-stage">
            {i > 0 && <ArrowDown size={13} aria-hidden="true" />}
            <div>{row.map(node => <span key={node}>{node}</span>)}</div>
          </div>)}
        </div>
        {!!project.stack.length && <div className="stack">{project.stack.map(name => <span title={name} key={name}><Brand name={name} size={15} />{name}</span>)}</div>}
      </>}
    </div>
        <div className="actions case-links">
          {project.prototype && <External href={project.prototype}>Figma prototype</External>}
          {project.demo && <External href={project.demo} className="button primary">Live application</External>}
          {project.source && <External href={project.source}>{project.id === 'hospital-management' ? 'Team project' : 'Source code'}</External>}
        </div>
      </div>
      <ProjectGallery key={project.id} project={project} />
    </div>
  </section>
}


export function RecordScene({ scene, index, setIndex, go, open }) {
  const award = scene === 'achievements'
  const records = award ? achievements : milestones
  const [first, second, description, project] = records[index]
  return <div className="content records-content">
    <SectionHeading number={award ? '05' : '06'} label={award ? 'Achievements' : 'Journey'} title={award ? <>Trophy<br /> chamber.</> : <>Development<br /> journey.</>} />
    <Sequence count={records.length} index={index} setIndex={setIndex} label={award ? 'achievement' : 'milestone'} />
    <div className="record" key={index}><span className="mono">{award ? second : first}</span><h2>{award ? first : second}</h2><p>{description}</p></div>
    <div className="actions">
      <button className="button secondary" onClick={() => open(award ? 'certificate' : 'milestone')}><BookOpen size={17} />{award ? 'Certificate details' : 'Open milestone'}</button>
      {project && <button className="text-button" onClick={() => go('projects/' + project)}>View project <ArrowRight size={15} /></button>}
    </div>
  </div>
}

export const overlayDetails = {
  education: ['Education', <><h2>National Engineering College</h2><p>Kovilpatti · B.E. Computer Science and Engineering · Expected graduation 2028</p><p>Technical interests include full-stack systems, mobile applications and AI-assisted tools. My approach is to build for real problems, test assumptions and learn from what breaks.</p></>],
  cgpa: ['Academic record', <><div className="cgpa-meter" role="meter" aria-label="CGPA" aria-valuemin={0} aria-valuemax={10} aria-valuenow={9.05}><strong>9.05</strong></div><p>CGPA / 10 · B.E. Computer Science and Engineering</p></>],
  resume: ['Resume', <><h2>Sanjula S. · Software Developer</h2><p>B.E. CSE · National Engineering College · 9.05 CGPA · 2028</p><div className="resume-preview"><a href={resume} aria-label="Open resume PDF" target="_blank" rel="noreferrer"><img src={resumePreview} alt="Preview of Sanjula’s resume" /></a><div><p>Technical skills, selected projects, achievements and contact information.</p><a className="button primary" href={resume} download>Download PDF <ArrowDown size={15} /></a></div></div></>],
}
