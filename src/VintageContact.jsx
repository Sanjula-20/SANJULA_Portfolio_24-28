import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, Feather, Mail, Volume2, VolumeX } from 'lucide-react'
import { formatLetter, letterLimits, letterRecipient, normalizeLetter, validateLetter } from './contact-letter'
import { sendWeb3FormsLetter } from './send-letter'
import './vintage-contact.css'

const fields = [
  ['name', 'Full name', 'text', 'name'],
  ['email', 'Email address', 'email', 'email'],
  ['phone', 'Phone number', 'tel', 'tel'],
  ['message', 'Your message'],
]
const blankLetter = { name: '', email: '', phone: '', message: '' }
const steps = ['Write', 'Ink', 'Fold', 'Post', 'Receipt']

function HandwrittenSheet({ text, reduced, onComplete }) {
  const [count, setCount] = useState(reduced ? text.length : 0)
  const completed = useRef(false)
  const sheet = useRef(null)
  const pen = useRef(null)

  useEffect(() => {
    if (reduced) { setCount(text.length); return }
    let frame
    const start = performance.now() + 500
    const tick = now => {
      const next = Math.min(text.length, Math.max(0, Math.floor((now - start) * Math.max(.028, text.length / 11000))))
      setCount(next)
      if (next < text.length) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [text, reduced])

  useEffect(() => {
    if (pen.current && sheet.current) {
      const edge = pen.current.offsetTop + 32
      const page = sheet.current
      if (edge > page.scrollTop + page.clientHeight) page.scrollTop = edge - page.clientHeight
    }
    if (count === text.length && !completed.current) {
      completed.current = true
      onComplete()
    }
  }, [count, text.length, onComplete])

  return <div className="letter-writing">
    <div className="vintage-inkwell" aria-hidden="true"><span /><i>INK</i>{!reduced && count === 0 && <Feather className="quill-dip" />}</div>
    <div className="vintage-paper handwritten-sheet" ref={sheet} tabIndex={0} aria-label={count === text.length ? 'Completed handwritten letter' : 'Letter being handwritten'}>
      <div className="letter-hand" aria-hidden={count < text.length}>
        {text.slice(0, count)}
        {count > 0 && count < text.length && <span className="quill-tip" ref={pen} aria-hidden="true"><Feather /></span>}
      </div>
    </div>
  </div>
}

function Envelope({ folded = false }) {
  return <span className={'vintage-envelope' + (folded ? ' is-folded' : '')} aria-hidden="true">
    <i className="envelope-flap" /><i className="envelope-wax">S</i>
  </span>
}

function PostingScene({ onPost, reduced }) {
  const letter = useRef(null)
  const slot = useRef(null)
  const drag = useRef(null)
  const busy = useRef(false)
  const timer = useRef(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [near, setNear] = useState(false)
  const [posting, setPosting] = useState(false)
  useEffect(() => () => clearTimeout(timer.current), [])

  function isNear(x, y) {
    const target = slot.current.getBoundingClientRect()
    return x >= target.left - 38 && x <= target.right + 38 && y >= target.top - 37 && y <= target.bottom + 37
  }

  function post() {
    if (busy.current) return
    busy.current = true
    const target = slot.current.getBoundingClientRect()
    const source = letter.current.parentElement.getBoundingClientRect()
    setOffset({
      x: target.left + target.width / 2 - source.left - source.width / 2,
      y: target.top + target.height / 2 - source.top - source.height / 2,
    })
    setNear(false)
    setPosting(true)
    timer.current = setTimeout(onPost, reduced ? 0 : 560)
  }

  function endDrag(event, cancelled) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    if (!cancelled && isNear(event.clientX, event.clientY)) { post(); return }
    setOffset({ x: 0, y: 0 })
    setNear(false)
  }

  return <div className="posting-panel">
    <div className="posting-scene">
    <div className="vintage-postbox" data-near={near} data-posting={posting}>
      <span className="postbox-crown" aria-hidden="true" />
      <span className="postbox-name">POST</span>
      <div className="postbox-slot" ref={slot} aria-label="Postbox opening" />
      <span className="postbox-plate" aria-hidden="true"><Mail size={22} /></span>
      <span className="postbox-inscription" aria-hidden="true">LETTER BOX</span>
    </div>
    <div className="envelope-origin">
      <motion.button type="button" className="mail-drag" aria-label="Drag envelope or press Enter to post" ref={letter}
        animate={{ ...offset, scale: posting ? .42 : 1, rotateX: posting ? -76 : 0, opacity: posting ? 0 : 1 }}
        transition={{ duration: posting && !reduced ? .55 : 0 }}
        disabled={posting}
        onClick={event => { if (event.detail === 0) post() }}
        onPointerDown={event => {
          if (event.button !== 0 || busy.current) return
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          const origin = drag.current
          if (origin?.id !== event.pointerId) return
          setOffset({ x: event.clientX - origin.x, y: event.clientY - origin.y })
          setNear(isNear(event.clientX, event.clientY))
        }}
        onPointerUp={event => endDrag(event, false)}
        onPointerCancel={event => endDrag(event, true)}
        onLostPointerCapture={event => endDrag(event, true)}>
        <Envelope />
      </motion.button>
    </div>
    </div>
    <button type="button" className="vintage-button post-letter-button" disabled={posting} onClick={post}>
      <Mail size={17} /> {posting ? 'Posting…' : 'Post letter'}
    </button>
    <p className="posting-hint">You can also drag the envelope into the slot.</p>
  </div>
}

function playPaperSound() {
  if (!window.AudioContext) return
  const context = new AudioContext()
  const samples = context.createBuffer(1, Math.floor(context.sampleRate * .24), context.sampleRate)
  const values = samples.getChannelData(0)
  for (let i = 0; i < values.length; i++) values[i] = (Math.random() * 2 - 1) * (1 - i / values.length) ** 2
  const sound = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const volume = context.createGain()
  sound.buffer = samples
  filter.type = 'bandpass'
  filter.frequency.value = 950
  volume.gain.value = .095
  sound.connect(filter).connect(volume).connect(context.destination)
  sound.onended = () => { void context.close() }
  sound.start()
}

export default function VintageContact({ close }) {
  const reduced = useReducedMotion()
  const dialog = useRef(null)
  const timer = useRef(null)
  const request = useRef(null)
  const draftId = useRef(null)
  const [stage, setStage] = useState(0)
  const [draft, setDraft] = useState(blankLetter)
  const [written, setWritten] = useState(false)
  const [folding, setFolding] = useState(false)
  const [sound, setSound] = useState(false)
  const [error, setError] = useState('')
  const [delivery, setDelivery] = useState(null)
  const letter = formatLetter(draft)

  useEffect(() => {
    dialog.current.showModal()
    return () => { clearTimeout(timer.current); request.current?.abort() }
  }, [])

  function dismiss() {
    dialog.current?.close()
    close()
  }

  function write(event) {
    event.preventDefault()
    const clean = normalizeLetter(draft)
    const issue = validateLetter(clean)
    if (issue) { setError(issue); return }
    setError('')
    setDraft(clean)
    draftId.current = crypto.randomUUID()
    setWritten(false)
    setStage(1)
  }

  function fold() {
    if (folding) return
    setFolding(true)
    if (sound) playPaperSound()
    timer.current = setTimeout(() => { setFolding(false); setStage(3) }, reduced ? 0 : 1350)
  }

  async function deliver() {
    if (request.current) return
    if (sound) playPaperSound()
    setDelivery('sending')
    setStage(4)
    const controller = new AbortController()
    request.current = controller
    try {
      if (__WEB3FORMS_ACCESS_KEY__) {
        const sent = await sendWeb3FormsLetter(draft, __WEB3FORMS_ACCESS_KEY__, controller.signal)
        setDelivery(sent ? 'sent' : 'failed')
        return
      }
      const result = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, id: draftId.current }),
        signal: controller.signal,
      })
      const json = result.headers.get('content-type')?.includes('application/json') ? await result.json() : null
      if (result.ok && json?.sent === true) setDelivery('sent')
      else if (json?.code === 'mail_unconfigured') setDelivery('unconfigured')
      else setDelivery('failed')
    } catch {
      if (!controller.signal.aborted) setDelivery('failed')
    } finally {
      request.current = null
    }
  }

  return <dialog ref={dialog} className="vintage-contact" aria-label="Vintage letter to Sanjula"
    onCancel={event => { event.preventDefault(); dismiss() }} onKeyDown={event => event.stopPropagation()}>
    <div className="vintage-desk" data-stage={stage}>
      <header className="vintage-header">
        <button className="vintage-quiet" onClick={dismiss}><ArrowLeft size={16} /> Portfolio</button>
        <ol className="letter-steps" aria-label="Letter progress">
          {steps.map((name, i) => <li key={name} aria-current={stage === i ? 'step' : undefined}>{name}</li>)}
        </ol>
        <button className="vintage-quiet" type="button" aria-label="Letter sounds" aria-pressed={sound} onClick={() => setSound(value => !value)}>
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </header>
      <div className="vintage-stage">
        <AnimatePresence mode="wait" initial={false}>
          <motion.section className="vintage-step" key={stage} initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .24 }}>
            {stage === 0 && <form className="vintage-paper vintage-form" onSubmit={write}>
              <div className="vintage-title"><Mail size={17} /><h2>Write me a letter</h2></div>
              <p className="letter-address">To {letterRecipient}</p>
              <div className="letter-fields">
                {fields.map(([name, label, type, autoComplete]) => <label key={name} className={'letter-field letter-field-' + name}>
                  {label}
                  {type ? <input required type={type} autoComplete={autoComplete} maxLength={letterLimits[name]} value={draft[name]}
                    onChange={event => setDraft({ ...draft, [name]: event.target.value })} />
                    : <textarea required rows={4} maxLength={letterLimits[name]} value={draft[name]}
                      onChange={event => setDraft({ ...draft, [name]: event.target.value })} />}
                </label>)}
              </div>
              {error && <p role="alert" className="letter-error">{error}</p>}
              <button className="vintage-button" type="submit">Next <ArrowRight size={16} /></button>
            </form>}
            {stage === 1 && <>
              <h2 className="vintage-scene-heading">Ink on paper</h2>
              <HandwrittenSheet text={letter} reduced={reduced} onComplete={() => setWritten(true)} />
              <div className="vintage-actions">
                <button className="vintage-quiet" onClick={() => setStage(0)}>Edit letter</button>
                <button className="vintage-button" disabled={!written} onClick={() => setStage(2)}>Fold my letter <ArrowRight size={16} /></button>
              </div>
            </>}
            {stage === 2 && <>
              <h2 className="vintage-scene-heading">{folding ? 'Folding your letter…' : 'Your letter is ready to fold'}</h2>
              <button type="button" className={'fold-letter' + (folding ? ' is-folding' : '')} onClick={fold} disabled={folding} aria-label="Fold and seal the handwritten letter">
                <span className="vintage-paper fold-middle"><span>To {letterRecipient}</span><small>{draft.message.slice(0, 100)}</small></span>
                <span className="vintage-paper fold-top" /><span className="vintage-paper fold-bottom" />
                <Envelope folded />
              </button>
              <p className="vintage-instruction">Click the parchment to fold and seal it.</p>
            </>}
            {stage === 3 && <>
              <p className="postal-eyebrow">The letterbox</p>
              <h2 className="vintage-scene-heading">Your letter is ready to travel</h2>
              <PostingScene onPost={deliver} reduced={reduced} />
            </>}
            {stage === 4 && <div className="vintage-paper letter-receipt" role="status">
              <p className="receipt-eyebrow">Portfolio post · Receipt</p>
              <div className="postal-stamp" aria-hidden="true">{delivery === 'sent' ? <Check size={28} /> : <Mail size={27} />}</div>
              {delivery === 'sent' && <>
                <h2>Your Letter Has Been Sent!</h2>
                <p>Thank you for reaching out! Your message is on its way. I’ll get back to you soon.</p>
                <div className="postal-particles" aria-hidden="true"><i /><i /><i /><i /></div>
              </>}
              {delivery === 'sending' && <><h2>Posting your letter…</h2><p>Please wait while the postbox sends your message.</p></>}
              {delivery === 'unconfigured' && <><h2>Letter not sent</h2><p>Delivery is not available yet. Your letter is still here.</p></>}
              {delivery === 'failed' && <><h2>Letter not sent</h2><p>We couldn't deliver your letter. Please try again.</p></>}
              {delivery !== 'sending' && <div className="vintage-actions">
                {delivery === 'failed' && <button type="button" className="vintage-button" onClick={deliver}>Try again</button>}
                {(delivery === 'failed' || delivery === 'unconfigured') && <button type="button" className="receipt-secondary" onClick={() => setStage(0)}>Edit letter</button>}
                <button type="button" className="vintage-button" onClick={dismiss}>Return to portfolio</button>
              </div>}
            </div>}
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  </dialog>
}
