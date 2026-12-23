import { useEffect, useRef, useState } from 'react'

const vertex = `attribute vec2 position; varying vec2 uv;
void main() { uv = position * .5 + .5; gl_Position = vec4(position, 0., 1.); }`
const fragment = `precision highp float;
varying vec2 uv;
uniform sampler2D previousImage;
uniform sampler2D nextImage;
uniform vec2 previousScale;
uniform vec2 nextScale;
uniform float progress;
uniform float hasPrevious;
uniform vec2 resolution;
uniform float touchMode;
uniform vec2 touchPoint;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x),
    mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.)), f.x), f.y);
}
void main() {
  float fine = hash(floor(uv * resolution));
  if (touchMode > .5) {
    vec2 aspect = vec2(resolution.x / resolution.y, 1.);
    float distanceToTouch = length((uv - touchPoint) * aspect);
    float cloud = noise(uv * 24.);
    float front = progress * (length(aspect) + .25);
    float wave = 1. - smoothstep(.025, .19, abs(distanceToTouch - front + (cloud-.5)*.09));
    wave *= sin(progress * 3.14159);
    vec2 jitter = vec2(fine-.5, hash(floor(uv*resolution)+19.)-.5);
    vec2 sampleUV = (uv-.5)*nextScale+.5 + jitter*.065*wave;
    vec4 color = texture2D(nextImage, clamp(sampleUV, 0., 1.));
    color.rgb += (fine-.5)*.35*wave;
    color.a *= 1. - wave * (1. - smoothstep(.18, .48, fine)) * .85;
    gl_FragColor = color;
    return;
  }
  float cloud = .64*noise(uv*9.) + .36*noise(uv*31.);
  float field = .42*uv.x + .34*cloud + .24*fine;
  float edge = smoothstep(-.055, .055, progress*1.14 - .07 - field);
  float band = (1.-smoothstep(.025,.19,abs(progress*1.14-.07-field))) * sin(progress*3.14159);
  vec2 shift = (vec2(fine, hash(floor(uv*resolution)+19.))-.5)*.022*band;
  vec2 a = (uv-.5)*previousScale+.5 + shift;
  vec2 b = (uv-.5)*nextScale+.5 - shift;
  vec4 oldColor = texture2D(previousImage, clamp(a,0.,1.)) * hasPrevious;
  vec4 newColor = texture2D(nextImage, clamp(b,0.,1.));
  vec4 color = mix(oldColor, newColor, edge);
  color.rgb += (fine-.5)*.22*band*color.a;
  gl_FragColor = color;
}`

function shader(gl, type, source) {
  const result = gl.createShader(type)
  gl.shaderSource(result, source)
  gl.compileShader(result)
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) { gl.deleteShader(result); throw new Error('Shader unavailable') }
  return result
}

function cover(image, width, height) {
  const ratio = image.naturalWidth / image.naturalHeight
  const frame = width / height
  return ratio > frame ? [frame / ratio, 1] : [1, ratio / frame]
}

export default function GrainDissolveImage({ src, alt, className = '' }) {
  const canvas = useRef(null)
  const previous = useRef(null)
  const [rendering, setRendering] = useState(false)
  const [touch, setTouch] = useState(null)

  function replay(x, y) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setTouch({ x, y })
  }

  useEffect(() => {
    const element = canvas.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let cancelled = false, frame = 0, gl, program, buffer, textures = [], shaders = [], observer
    setRendering(false)
    const image = new Image()
    image.crossOrigin = 'anonymous'
    const finish = () => { previous.current = image; setRendering(false) }
    const stop = () => { cancelAnimationFrame(frame); if (image.complete && image.naturalWidth) finish() }
    const onMotion = () => { if (motion.matches) stop() }
    motion.addEventListener('change', onMotion)
    image.onload = () => {
      if (cancelled) return
      if (motion.matches) return finish()
      try {
        gl = element.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false })
        if (!gl) return finish()
        shaders = [shader(gl, gl.VERTEX_SHADER, vertex), shader(gl, gl.FRAGMENT_SHADER, fragment)]
        program = gl.createProgram()
        shaders.forEach(s => gl.attachShader(program, s))
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Program unavailable')
        gl.useProgram(program)
        buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW)
        const pos = gl.getAttribLocation(program, 'position')
        gl.enableVertexAttribArray(pos)
        gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
        const old = previous.current || image
        for (const [index, source] of [old, image].entries()) {
          const texture = gl.createTexture()
          textures.push(texture)
          gl.activeTexture(gl.TEXTURE0 + index)
          gl.bindTexture(gl.TEXTURE_2D, texture)
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
        }
        const uniform = name => gl.getUniformLocation(program, name)
        gl.uniform1i(uniform('previousImage'), 0)
        gl.uniform1i(uniform('nextImage'), 1)
        gl.uniform1f(uniform('hasPrevious'), previous.current ? 1 : 0)
        gl.uniform1f(uniform('touchMode'), touch ? 1 : 0)
        gl.uniform2f(uniform('touchPoint'), touch?.x ?? .5, touch?.y ?? .5)
        const resize = () => {
          const width = Math.max(1, element.clientWidth), height = Math.max(1, element.clientHeight)
          const ratio = Math.min(devicePixelRatio || 1, 1.5)
          element.width = Math.round(width*ratio); element.height = Math.round(height*ratio)
          gl.viewport(0, 0, element.width, element.height)
          gl.uniform2f(uniform('resolution'), element.width, element.height)
          gl.uniform2f(uniform('previousScale'), ...cover(old, width, height))
          gl.uniform2f(uniform('nextScale'), ...cover(image, width, height))
        }
        resize()
        observer = new ResizeObserver(resize)
        observer.observe(element)
        const start = performance.now()
        const draw = now => {
          if (cancelled) return
          const t = Math.min(1, (now-start)/(touch ? 850 : 1100))
          const eased = t*t*(3-2*t)
          gl.uniform1f(uniform('progress'), eased)
          gl.drawArrays(gl.TRIANGLES, 0, 6)
          if (t === 0 || t < 1) { setRendering(true); frame = requestAnimationFrame(draw) }
          else finish()
        }
        frame = requestAnimationFrame(draw)
      } catch { finish() }
    }
    image.onerror = () => { if (!cancelled) setRendering(false) }
    image.src = src
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', onMotion)
      observer?.disconnect()
      image.onload = image.onerror = null
      if (gl) {
        textures.forEach(t => gl.deleteTexture(t))
        if (buffer) gl.deleteBuffer(buffer)
        if (program) gl.deleteProgram(program)
        shaders.forEach(s => gl.deleteShader(s))
      }
    }
  }, [src, touch])

  return <span className={'grain-dissolve-image ' + className} data-rendering={rendering}
    role="button" tabIndex={0} aria-label="Play portrait grain effect"
    onPointerDown={event => {
      if (event.button !== 0) return
      const rect = event.currentTarget.getBoundingClientRect()
      replay(Math.max(0, Math.min(1, (event.clientX-rect.left)/rect.width)),
        Math.max(0, Math.min(1, 1-(event.clientY-rect.top)/rect.height)))
    }}
    onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); replay(.5, .5) }
    }}>
    <img src={src} alt={alt} fetchPriority="high" />
    <canvas ref={canvas} aria-hidden="true" />
  </span>
}
