import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Box, BriefcaseBusiness, CodeXml, Download, Feather, House, Layers3, Mail, Orbit, ScrollText, Trophy, X } from 'lucide-react'
import { achievements, certificateImages, email, homeIntro, linkedin, milestones, projects, resume, skillrackProfile } from './content'
import ResumeSheet from './ResumeSheet'
import CursorGlow from './CursorGlow'
import JetNavigator from './JetNavigator'
import { Brand, CaseStudy, overlayDetails, RecordScene } from './views'
import Paper from './Paper'
import { Button } from './ui/Button'
import ProjectExhibition from './ProjectExhibition'
import './style.css'
import { AnimatedThemeToggler } from './ui/animated-theme-toggler'
import { HomePortrait } from './HomePortrait'
import { LayeredText } from '@/components/ui/layered-text'
import ProfileActivity from './ProfileActivity'
import './welcome.css'
import SkillsSphere from './SkillsSphere'
import CareerTimeline from './CareerTimeline'
import AchievementGallery from './AchievementGallery'
import { GradientBackground } from '@/components/ui/jade-sky'
import CertificateWheel from './CertificateWheel'
import './theme.css'
import './page-turn.css'
import './liquid-glass.css'
import './button-finish.css'
import './hover-highlights.css'
import './developer-cursor.css'
import { LiquidGlassFilter } from '@/components/ui/liquid-glass-button'

const Scene = lazy(() => import('./Scene'))
const VintageContact = lazy(() => import('./VintageContact'))
const destinations = [
  ['home', 'Home', House],
  ['projects', 'Projects', Layers3],
  ['skills', 'Skills', Orbit],
  ['achievements', 'Achievements', Trophy],
  ['experience', 'Experience & Education', BriefcaseBusiness],
  ['certifications', 'Certifications', ScrollText],
]
const aliases = { hero: 'home', about: 'home', contact: 'home/contact', timeline: 'journey', internship: 'experience', education: 'experience' }
const chapterOf = section => section === 'journey' ? 'experience' : section
const homeLettering = ['Learn', 'Create', 'Build'].map(word => ({ top: word, bottom: word }))

function readRoute() {
  const route = (location.hash.slice(1) || location.pathname).replace(/^\/+|\/+$/g, '') || 'home'
  if (route === 'welcome') return 'home'
  if (route === 'home/about') return 'home'
  const [section, slug, extra] = (aliases[route] ?? route).split('/')
  if (!destinations.some(([id]) => id === chapterOf(section))) return 'missing'
  if (!slug) return section
  if (!extra && section === 'home' && slug === 'contact') return section + '/' + slug
  return !extra && section === 'projects' && projects.some(project => project.id === slug) ? section + '/' + slug : 'missing'
}

function hrefFor(route) {
  return '/' + route
}

function useCompact() {
  const media = '(max-width: 720px)'
  const [compact, setCompact] = useState(() => matchMedia(media).matches)
  useEffect(() => {
    const query = matchMedia(media)
    const update = () => setCompact(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return compact
}

function Home({ go }) {
  const [activity, setActivity] = useState(null)
  const split = useRef(null)
  const profile = useRef(null)
  useLayoutEffect(() => {
    if (!split.current || !profile.current) return
    const portrait = split.current.querySelector('.home-portrait')
    const sync = () => {
      if (!split.current || !profile.current) return
      split.current.style.setProperty('--profile-height', profile.current.offsetHeight + 'px')
      if (portrait) split.current.style.setProperty('--portrait-height', portrait.clientHeight + 'px')
    }
    const observer = new ResizeObserver(sync)
    observer.observe(profile.current)
    if (portrait) observer.observe(portrait)
    sync()
    return () => observer.disconnect()
  }, [])
  function navigate(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    go(event.currentTarget.pathname.slice(1))
  }
  return <div className="home-page"><section ref={split} className="home-split" aria-labelledby="home-title">
    <LayeredText className="home-word-stack" lines={homeLettering} />
    <div className="home-visual"><HomePortrait /></div>
    <div className="home-profile" ref={profile}>
      <div className="home-profile-heading">
        <div>
          <p className="eyebrow">Third-year student</p>
          <h1 id="home-title">Sanjula S</h1>
          <p className="home-profile-role">Software Developer</p>
        </div>
      </div>
      <div className="home-profile-about">
        <h2>Meet me</h2>
        <p className="home-profile-intro">{homeIntro}</p>
      </div>
    <div className="actions">
      <Button asChild variant="secondary"><a href="/projects" onClick={navigate}>View projects <ArrowRight size={18} /></a></Button>
      <Button asChild><a id="home-contact-trigger" href="/home/contact" onClick={navigate}><Mail size={17} />Contact me</a></Button>
    </div>
    <div className="socials">
      <button type="button" aria-label="GitHub activity" aria-haspopup="dialog" onClick={() => setActivity('github')}><Brand name="GitHub" size={18} /></button>
      <a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><span className="linkedin">in</span></a>
      <a href={'mailto:' + email} aria-label="Email"><Mail size={18} /></a>
      <button type="button" aria-label="LeetCode activity" aria-haspopup="dialog" onClick={() => setActivity('leetcode')}><Brand name="LeetCode" size={18} /></button>
      <a href={skillrackProfile} target="_blank" rel="noreferrer" aria-label="Skillrack profile" title="Skillrack"><CodeXml size={18} aria-hidden="true" /></a>
    </div>
    {activity && <ProfileActivity platform={activity} onClose={() => setActivity(null)} />}
    </div>
  </section>
  </div>
}

function App() {
  useEffect(() => {
    const selector = 'button, a[href], [role="button"]'
    let highlighted = null
    function move(event) {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return
      const control = event.target.closest(selector)
      if (highlighted && highlighted !== control) {
        highlighted.style.removeProperty('--glint-x')
        highlighted.style.removeProperty('--glint-y')
      }
      highlighted = control
      if (!control) return
      const rect = control.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      control.style.setProperty('--glint-x', ((event.clientX - rect.left) / rect.width * 100) + '%')
      control.style.setProperty('--glint-y', ((event.clientY - rect.top) / rect.height * 100) + '%')
    }
    function leave() {
      highlighted?.style.removeProperty('--glint-x')
      highlighted?.style.removeProperty('--glint-y')
      highlighted = null
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      leave()
    }
  }, [])
  useEffect(() => {
    function updateButtonHighlight(event) {
      if (!(event.target instanceof Element) || event.pointerType === 'touch') return
      const control = event.target.closest('button, a.button, .socials a, a.text-button, .activity-profile-link')
      if (!control) return
      const bounds = control.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      control.style.setProperty('--hover-x', ((event.clientX - bounds.left) / bounds.width * 100) + '%')
      control.style.setProperty('--hover-y', ((event.clientY - bounds.top) / bounds.height * 100) + '%')
    }
    document.addEventListener('pointermove', updateButtonHighlight, { passive: true })
    document.addEventListener('pointerover', updateButtonHighlight, { passive: true })
    return () => {
      document.removeEventListener('pointermove', updateButtonHighlight)
      document.removeEventListener('pointerover', updateButtonHighlight)
    }
  }, [])
  const [route, setRoute] = useState(readRoute)
  const routeRef = useRef(route)
  const [award, setAward] = useState(0)
  const [milestone, setMilestone] = useState(0)
  const [tab, setTab] = useState(0)
  const [overlay, setOverlay] = useState(null)
  const [active, setActive] = useState(false)
  const [webgl, setWebgl] = useState(() => {
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      const supported = Boolean(context)
      context?.getExtension('WEBGL_lose_context')?.loseContext()
      return supported
    } catch { return false }
  })
  const [dragging, setDragging] = useState(false)
  const reduced = useReducedMotion()
  const compact = useCompact()
  const pointer = useRef({ x: 0, y: 0, drag: 0 })
  const gesture = useRef(null)
  const modal = useRef(null)
  const backFocus = useRef(null)
  const pageTransition = useRef(null)
  const scrollStage = useRef(null)
  const pendingScroll = useRef('initial')
  const scrollLock = useRef(null)
  const scrollFrame = useRef(0)
  const [section, slug] = route.split('/')
  const contactOpen = route === 'home/contact'
  const scene = section
  const projectId = section === 'projects' ? slug : undefined
  const project = projects.find(item => item.id === projectId)
  const current = Math.max(0, destinations.findIndex(([id]) => id === chapterOf(section)))
  const universe = scene === 'projects' && !project
  const displayIndex = scene === 'achievements' ? award : milestone
  const isChapter = route === section && destinations.some(([id]) => id === section)

  function applyRoute(next) {
    if (next === routeRef.current) return
    if (next === 'projects' && routeRef.current.startsWith('projects/')) {
      const index = projects.findIndex(item => 'projects/' + item.id === routeRef.current)
      if (index >= 0) backFocus.current = index
    }
    routeRef.current = next
    pointer.current.drag = 0
    setOverlay(null)
    setTab(0)
    setActive(false)
    setRoute(next)
  }

  function stopScrolling(stage = scrollStage.current) {
    cancelAnimationFrame(scrollFrame.current)
    scrollFrame.current = 0
    scrollLock.current = false
    stage?.classList.remove('is-navigating')
  }

  function scrollToPanel(stage, panel, animate) {
    stopScrolling(stage)
    panel.querySelector('.career-timeline')?.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'instant' })
    const end = Math.min(panel.offsetTop, stage.scrollHeight - stage.clientHeight)
    const start = stage.scrollTop
    if (!animate || Math.abs(end - start) < 2) {
      stage.scrollTo({ top: end, behavior: 'instant' })
      return
    }
    const duration = Math.min(850, Math.max(380, 340 + Math.sqrt(Math.abs(end - start)) * 9))
    const began = performance.now()
    scrollLock.current = true
    stage.classList.add('is-navigating')
    const step = now => {
      const progress = Math.min(1, (now - began) / duration)
      const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
      stage.scrollTo({ top: start + (end - start) * eased, behavior: 'instant' })
      if (progress < 1) scrollFrame.current = requestAnimationFrame(step)
      else stopScrolling(stage)
    }
    scrollFrame.current = requestAnimationFrame(step)
  }

  function go(next) {
    if (next === 'education') next = 'experience'
    if (next === route) {
      if (isChapter) {
        const stage = scrollStage.current
        const panel = stage?.querySelector('[data-chapter="' + next + '"]')
        if (panel) scrollToPanel(stage, panel, !reduced)
      }
      return
    }
    if (contactOpen && next === 'home') document.getElementById('home-contact-trigger')?.focus()
    history.pushState({ portfolioFrom: route }, '', hrefFor(next))
    transitionRoute(next)
  }

  function transitionRoute(next) {
    const previous = routeRef.current
    if (next === previous) return
    const order = route => {
      const [section, ...parts] = route.split('/')
      return destinations.findIndex(([id]) => id === chapterOf(section)) * 10 + parts.length
    }
    const root = document.documentElement
    root.dataset.pageDirection = order(next) >= order(previous) ? 'forward' : 'back'
    pageTransition.current?.skipTransition()
    if (destinations.some(([id]) => id === next)) {
      pendingScroll.current = 'navigate'
      applyRoute(next)
      return
    }
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches ||
        previous === 'home/contact' || next === 'home/contact') {
      applyRoute(next)
      return
    }
    const transition = document.startViewTransition(() => flushSync(() => applyRoute(next)))
    pageTransition.current = transition
    transition.finished.catch(() => {}).finally(() => {
      if (pageTransition.current === transition) pageTransition.current = null
    })
  }

  function chooseProject(index) {
    go('projects/' + projects[index].id)
  }

  useEffect(() => {
    const restore = () => transitionRoute(readRoute())
    addEventListener('popstate', restore)
    addEventListener('hashchange', restore)
    return () => { removeEventListener('popstate', restore); removeEventListener('hashchange', restore) }
  }, [])

  useLayoutEffect(() => {
    if (location.pathname === '/home/about' || location.hash === '#about') history.replaceState(history.state, '', '/home')
    if (location.pathname === '/education' || location.hash === '#education') history.replaceState(history.state, '', '/experience')
  }, [])

  useLayoutEffect(() => {
    const stage = scrollStage.current
    if (!isChapter || !stage || !pendingScroll.current) return
    const target = stage.querySelector('[data-chapter="' + section + '"]')
    if (!target) return
    const animate = pendingScroll.current === 'navigate' && !reduced
    pendingScroll.current = null
    scrollToPanel(stage, target, animate)
  }, [route, isChapter, section, reduced])

  useEffect(() => {
    const stage = scrollStage.current
    if (!isChapter || !stage) return
    const panels = [...stage.querySelectorAll('[data-chapter]')]
    let frame = 0
    const update = () => {
      frame = 0
      if (scrollLock.current) return
      const middle = stage.scrollTop + stage.clientHeight * .42
      const panel = panels.findLast(item => item.offsetTop <= middle)
      const next = panel?.dataset.chapter
      if (!next || next === routeRef.current) return
      history.replaceState({ portfolioFrom: next }, '', hrefFor(next))
      applyRoute(next)
    }
    const onScroll = () => {
      if (scrollLock.current) return
      if (!frame) frame = requestAnimationFrame(update)
    }
    const interrupt = () => {
      if (!scrollLock.current) return
      stopScrolling(stage)
      if (!frame) frame = requestAnimationFrame(update)
    }
    const interruptOnKey = event => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) interrupt()
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('is-visible', entry.isIntersecting)
    }, { root: stage, threshold: 0 })
    panels.forEach(panel => observer.observe(panel))
    stage.classList.add('reveal-ready')
    stage.addEventListener('scroll', onScroll, { passive: true })
    stage.addEventListener('wheel', interrupt, { passive: true })
    stage.addEventListener('touchstart', interrupt, { passive: true })
    stage.addEventListener('pointerdown', interrupt, { passive: true })
    stage.addEventListener('keydown', interruptOnKey)
    return () => {
      observer.disconnect()
      stage.removeEventListener('scroll', onScroll)
      stage.removeEventListener('wheel', interrupt)
      stage.removeEventListener('touchstart', interrupt)
      stage.removeEventListener('pointerdown', interrupt)
      stage.removeEventListener('keydown', interruptOnKey)
      stopScrolling(stage)
      cancelAnimationFrame(frame)
    }
  }, [isChapter])

  useEffect(() => () => cancelAnimationFrame(scrollFrame.current), [])

  useEffect(() => {
    document.title = (route === 'home/about' ? 'About' : project?.name ?? destinations[current][1]) + ' · Sanjula S.'
  }, [current, project, route])

  useEffect(() => {
    if (overlay && modal.current && !modal.current.open) modal.current.showModal()
  }, [overlay])

  useEffect(() => {
    function onKey(event) {
      if (event.defaultPrevented || contactOpen) return
      if (event.altKey || event.ctrlKey || event.metaKey || overlay || event.target.matches('input, textarea, select')) return
      if (event.key === 'Escape' && route !== 'home') {
        if (section === 'home') { go('home'); return }
        const previous = history.state?.portfolioFrom
        if (project && previous !== 'projects') go('projects')
        else if (previous && previous !== 'missing' && previous !== route) history.back()
        else go('home')
        return
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [current, overlay, route, project, contactOpen])

  function startInspect(event) {
    if (event.button !== 0 || !event.isPrimary) return
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveInspect(event) {
    const start = gesture.current
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.x
    if (Math.abs(dx) > 6) setDragging(true)
  }

  function endInspect(event, canceled = false) {
    const start = gesture.current
    if (start?.id !== event.pointerId) return
    gesture.current = null
    setDragging(false)
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!canceled && scene === 'home' && Math.hypot(dx, dy) < 7) {
      setActive(value => !value)
    }
  }

  let details = overlayDetails[overlay]
  if (overlay === 'certificate') {
    const [name, recognition, description] = achievements[award]
    const image = certificateImages[name]
    details = [name, <><h2>{recognition}</h2><p>{description}</p>{image
      ? <a className="achievement-certificate" href={image} target="_blank" rel="noreferrer" aria-label={'Open certificate image for ' + name}>
        <img src={image} alt={name === 'EmpowerHER' ? 'Thoothukudi District Police Hackathon 2025 participation certificate' : name + ' certificate'} />
        {name === 'EmpowerHER' && <span>Thoothukudi District Police Hackathon 2025</span>}
      </a>
      : <button className="text-button" onClick={() => go('certifications')}>Browse certificate archive <ArrowUpRight size={15} /></button>}</>]
  }
  if (overlay === 'milestone') {
    const [date, name, description] = milestones[milestone]
    details = [name, <><span className="mono">{date}</span><h2>{name}</h2><p>{description}</p></>]
  }


  function renderPanel(panelRoute) {
    const [panelSection, panelSlug] = panelRoute.split('/')
    const panelScene = panelSection
    const panelProject = panelSection === 'projects' ? projects.find(item => item.id === panelSlug) : undefined
    const panelUniverse = panelScene === 'projects' && !panelProject
    return <div className={'portfolio-contents scene-' + panelScene}>
      {panelUniverse && <div className="single-exhibition">
        <ProjectExhibition onChoose={chooseProject} backFocus={backFocus} />
      </div>}
      {panelScene !== 'home' && panelScene !== 'missing' && panelScene !== 'projects' && panelScene !== 'skills' && panelScene !== 'certifications' && panelScene !== 'experience' && panelScene !== 'achievements' && <div className={'art ' + (dragging ? 'is-dragging' : '')} >
        <div className="art-grid" aria-hidden="true" />
        <div className="reticle reticle-top" aria-hidden="true">+</div>
        <div className="reticle reticle-bottom" aria-hidden="true">+</div>
        <div className="art-orbit" aria-hidden="true" />
        <div className="art-orbit outer" aria-hidden="true" />
        {(!webgl || panelScene !== scene) && <div className="fallback-art" aria-hidden="true"><Box /><span /><span /></div>}
        {webgl && panelScene === scene && <div className="canvas-wrap" aria-hidden="true"><Suspense fallback={null}>
          <Scene scene={panelScene} index={displayIndex} pointer={pointer} active={active}
            compact={compact} reduced={reduced} onLost={() => setWebgl(false)} />
        </Suspense></div>}
        <div className="inspect-surface" aria-hidden="true" onPointerEnter={() => setActive(true)} onPointerLeave={() => setActive(false)}
          onPointerDown={startInspect} onPointerMove={moveInspect} onPointerUp={endInspect} onPointerCancel={event => endInspect(event, true)} onLostPointerCapture={event => endInspect(event, true)} />
      </div>}
      <div className="page">
          {panelScene === 'home' && <Home go={go} />}
          {panelProject && <CaseStudy project={panelProject} go={go} tab={tab} setTab={setTab} reduced={reduced} />}
          {panelScene === 'skills' && <SkillsSphere go={go} />}
          {panelScene === 'certifications' && <CertificateWheel />}
          {panelScene === 'experience' && <CareerTimeline go={go} open={setOverlay} />}
          {panelScene === 'achievements' && <AchievementGallery index={award} setIndex={setAward} go={go} open={setOverlay} />}
          {panelScene === 'journey' && <RecordScene scene={panelScene} index={milestone} setIndex={setMilestone} go={go} open={setOverlay} />}
          {panelScene === 'missing' && <div className="content"><h1 className="section-title">Scene unavailable.</h1><button className="button primary" onClick={() => go('home')}>Return home <ArrowRight size={16} /></button></div>}
      </div>
    </div>
  }

  return <div className={'app portfolio-app scene-' + scene + (universe ? ' has-exhibition' : project ? ' has-case-study' : '')} onPointerMove={event => {
    if (reduced) return
    pointer.current.x = event.clientX / innerWidth * 2 - 1
    pointer.current.y = event.clientY / innerHeight * 2 - 1
  }}>
    <CursorGlow />
    <JetNavigator destination={contactOpen ? destinations.length : current} stops={destinations.length + 1} />
    <LiquidGlassFilter />
    <div className="background jade-sky-background"><GradientBackground /></div>
    <header className="topbar">
      <a href="/home" className="wordmark" onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); go('home') } }}><Feather size={23} aria-hidden="true" /><span>SANJULA<span className="wordmark-period">.</span></span></a>
      <div className="header-actions">
        <a className="header-resume" href={resume} download="Sanjula-S-Resume.pdf" aria-label="Download resume"><Download size={16} aria-hidden="true" /> Resume</a>
        <AnimatedThemeToggler variant="hexagon" />
      </div>
    </header>
    <main id="main" ref={scrollStage} className={'stage portfolio-stage' + (isChapter ? ' chapter-scroll' : '')} tabIndex={isChapter ? 0 : undefined}>
      {isChapter ? destinations.map(([id]) => <section key={id} data-chapter={id} className={'portfolio-panel scene-' + id} aria-label={id}>
        {renderPanel(id)}
      </section>) : renderPanel(contactOpen ? 'home' : route)}
    </main>
    <footer className="bottom portfolio-bottom">
      <nav className="dock" aria-label="Portfolio navigation">
        {destinations.map(([id, label, Icon], index) => <button key={id} type="button"
          className={index === current ? 'current' : undefined}
          aria-current={index === current ? 'page' : undefined} aria-label={label}
          onClick={() => go(id)}>
          <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
          <span className="dock-label" aria-hidden="true">{label}</span>
        </button>)}
      </nav>
    </footer>
    {contactOpen && <Suspense fallback={null}><VintageContact close={() => go('home')} /></Suspense>}
    {overlay && <dialog ref={modal} className="overlay" aria-label={details?.[0] ?? 'Portfolio controls'}
      onCancel={event => { event.preventDefault(); setOverlay(null) }}
      onClick={event => { if (event.target === event.currentTarget) setOverlay(null) }}>
      <div className="dialog-inner">
        <button className="icon-button close" aria-label="Close dialog" autoFocus onClick={() => setOverlay(null)}><X size={19} /></button>
        {details ? <Paper key={overlay} title={details[0]} reduced={reduced}>{details[1]}</Paper> :
          <><h2>Portfolio controls</h2><p>Use the icons at the bottom to browse the portfolio. Escape closes a panel or takes you back. Tap any exhibition step to open its case study.</p></>}
      </div>
    </dialog>}
    <ResumeSheet />
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
