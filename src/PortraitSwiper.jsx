import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { portrait } from './content'
import './portrait-swiper.css'

const photos = [
  { src: portrait, alt: 'Portrait of Sanjula S' },
  { src: '/assets/profile/sanjula-home.png', alt: 'Sanjula S in an orange shawl' },
  { src: '/assets/profile/sanjula-original.jpg', alt: 'Sanjula S profile photograph' },
]

export default function PortraitSwiper() {
  const [slide, setSlide] = useState({ index: 0, direction: 1 })
  const reduced = useReducedMotion()
  function move(direction) {
    setSlide(current => ({ index: (current.index + direction + photos.length) % photos.length, direction }))
  }
  const variants = {
    enter: direction => ({ x: reduced ? 0 : direction * 100 + '%' }),
    visible: { x: 0 },
    exit: direction => ({ x: reduced ? 0 : direction * -100 + '%' }),
  }
  return <figure className="home-portrait portrait-swiper" aria-label="Profile photo gallery"
    onKeyDown={event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    }}>
    <div className="portrait-frame"
      onPointerDown={event => {
        event.currentTarget.dataset.startX = String(event.clientX)
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={event => {
        const delta = event.clientX - Number(event.currentTarget.dataset.startX)
        delete event.currentTarget.dataset.startX
        if (Math.abs(delta) > 35) move(delta < 0 ? 1 : -1)
      }}
      onPointerCancel={event => { delete event.currentTarget.dataset.startX }}>
      <AnimatePresence initial={false} custom={slide.direction}>
        <motion.div key={slide.index} custom={slide.direction} variants={variants}
          initial="enter" animate="visible" exit="exit"
          transition={{ duration: reduced ? 0 : .48, ease: [.22, 1, .36, 1] }}
          className="portrait-slide">
          <img src={photos[slide.index].src} alt={photos[slide.index].alt}
            draggable="false" fetchPriority={slide.index === 0 ? 'high' : 'auto'} />
        </motion.div>
      </AnimatePresence>
    </div>
    <figcaption className="portrait-controls">
      <button type="button" aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
      <div className="portrait-dots">
        {photos.map((photo, index) => <button type="button" key={photo.src}
          aria-label={'Show photo ' + (index + 1)} aria-current={index === slide.index ? 'true' : undefined}
          onClick={() => setSlide({ index, direction: index > slide.index ? 1 : -1 })} />)}
      </div>
      <button type="button" aria-label="Next photo" onClick={() => move(1)}><ChevronRight size={16} /></button>
      <span className="extrusion-accessible" aria-live="polite">Photo {slide.index + 1} of {photos.length}</span>
    </figcaption>
  </figure>
}
