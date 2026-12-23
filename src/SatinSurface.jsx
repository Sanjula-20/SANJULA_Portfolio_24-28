import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { SatinCloth } from './satin-cloth'

export default function SatinSurface({ image, alt }) {
  const host = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const element = host.current
    if (!element) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const canvas = renderer.domElement
    canvas.className = 'satin-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    element.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(26, 1, .1, 30)
    camera.position.set(0, -.45, 5.3)
    camera.lookAt(0, 0, .12)
    const width = 1.72, height = width * 760 / 818
    const columns = 42, rows = 39
    const cloth = new SatinCloth(width, height, columns, rows)
    const geometry = new THREE.PlaneGeometry(width, height, columns, rows)
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4)
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: .38, metalness: 0,
      sheen: .65, sheenRoughness: .4, sheenColor: new THREE.Color(0xffffff),
      clearcoat: .1, clearcoatRoughness: .4, side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)
    // A softly blurred table shadow keeps the transparent scene grounded
    // without a hard-edged shadow map extending beyond the portrait.
    const shadowCanvas = document.createElement('canvas')
    shadowCanvas.width = shadowCanvas.height = 256
    const shadowContext = shadowCanvas.getContext('2d')
    shadowContext.filter = 'blur(12px)'
    shadowContext.fillStyle = '#142b20'
    shadowContext.fillRect(27, 27, 202, 202)
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas)
    const floorGeometry = new THREE.PlaneGeometry(width * 1.28, height * 1.28)
    const floorMaterial = new THREE.MeshBasicMaterial({
      map: shadowTexture, transparent: true, opacity: .23, depthWrite: false,
    })
    const floor = new THREE.Mesh(floorGeometry, floorMaterial)
    floor.position.z = -.018
    scene.add(floor)
    scene.add(new THREE.AmbientLight(0xffffff, 1.65))
    const key = new THREE.DirectionalLight(0xffffff, 2)
    key.position.set(-2.5, 3, 5)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xffffff, .55)
    fill.position.set(3, -.5, 3)
    scene.add(fill)

    let disposed = false, loaded = false, visible = true, frame = 0
    let last = 0, accumulator = 0, until = 0, pointerId = null, keyboardGrab = false
    let keyboardX = 0, keyboardY = 0
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.38)
    const hit = new THREE.Vector3()
    const loader = new THREE.TextureLoader()
    const texture = loader.load(image, loadedTexture => {
      if (disposed) { loadedTexture.dispose(); return }
      loadedTexture.colorSpace = THREE.SRGBColorSpace
      material.map = loadedTexture
      material.needsUpdate = true
      loaded = true
      wake(4000)
    }, undefined, () => { if (!disposed) setReady(false) })

    function resize() {
      const w = element.clientWidth, h = element.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      const halfHeight = Math.max(height * .55, width * .55 / camera.aspect)
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfHeight / 5.18))
      camera.updateProjectionMatrix()
      wake(100)
    }
    function wake(duration) {
      if (disposed) return
      until = Math.max(until, performance.now() + duration)
      if (visible && loaded && !frame) {
        last = 0
        accumulator = 0
        frame = requestAnimationFrame(draw)
      }
    }
    function draw(now) {
      frame = 0
      if (disposed || !visible || !loaded) return
      if (!last) last = now
      accumulator += Math.min((now - last) / 1000, .05)
      last = now
      while (accumulator >= 1 / 60) {
        cloth.step()
        accumulator -= 1 / 60
      }
      const positions = geometry.attributes.position
      positions.array.set(cloth.position)
      positions.needsUpdate = true
      geometry.computeVertexNormals()
      renderer.render(scene, camera)
      if (!element.dataset.ready) {
        element.dataset.ready = 'true'
        setReady(true)
      }
      if (cloth.grab || now < until) frame = requestAnimationFrame(draw)
    }
    function setRay(event) {
      const rect = canvas.getBoundingClientRect()
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1)
      raycaster.setFromCamera(pointer, camera)
    }
    function down(event) {
      if (!loaded || pointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return
      setRay(event)
      const intersection = raycaster.intersectObject(mesh, false)[0]
      if (!intersection?.uv) return
      event.preventDefault()
      pointerId = event.pointerId
      keyboardGrab = false
      const uv = intersection.uv
      cloth.start(uv.x, uv.y, intersection.point.x, intersection.point.y)
      canvas.setPointerCapture(event.pointerId)
      element.dataset.grabbing = 'true'
      wake(4000)
    }
    function move(event) {
      if (event.pointerId !== pointerId) return
      event.preventDefault()
      setRay(event)
      if (raycaster.ray.intersectPlane(plane, hit)) {
        cloth.move(
          THREE.MathUtils.clamp(hit.x, -width * .8, width * .8),
          THREE.MathUtils.clamp(hit.y, -height * .8, height * .8)
        )
        wake(4000)
      }
    }
    function release(event) {
      if (pointerId === null || (event && event.pointerId !== pointerId)) return
      pointerId = null
      cloth.release()
      delete element.dataset.grabbing
      wake(3500)
    }
    function keydown(event) {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault()
        if (event.repeat || pointerId !== null) return
        keyboardGrab = !keyboardGrab
        if (keyboardGrab) {
          keyboardX = keyboardY = 0
          cloth.start(.5, .5, 0, 0)
          element.dataset.grabbing = 'true'
        } else {
          cloth.release()
          delete element.dataset.grabbing
        }
        wake(3500)
      } else if (event.key === 'Escape' && keyboardGrab) {
        keyboardGrab = false
        cloth.release()
        delete element.dataset.grabbing
        wake(3500)
      } else if (keyboardGrab && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault()
        keyboardX = THREE.MathUtils.clamp(keyboardX + (event.key === 'ArrowRight' ? .06 : event.key === 'ArrowLeft' ? -.06 : 0), -width / 2, width / 2)
        keyboardY = THREE.MathUtils.clamp(keyboardY + (event.key === 'ArrowUp' ? .06 : event.key === 'ArrowDown' ? -.06 : 0), -height / 2, height / 2)
        cloth.move(keyboardX, keyboardY)
        wake(3500)
      }
    }
    function blur() {
      if (keyboardGrab) {
        keyboardGrab = false
        cloth.release()
        delete element.dataset.grabbing
        wake(3500)
      }
    }
    function contextLost(event) {
      event.preventDefault()
      cancelAnimationFrame(frame)
      frame = 0
      delete element.dataset.ready
      setReady(false)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) {
        cancelAnimationFrame(frame)
        frame = 0
        release()
        blur()
      } else wake(500)
    })
    visibility.observe(element)
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', release)
    canvas.addEventListener('pointercancel', release)
    canvas.addEventListener('lostpointercapture', release)
    canvas.addEventListener('webglcontextlost', contextLost)
    element.addEventListener('keydown', keydown)
    element.addEventListener('blur', blur)
    resize()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointercancel', release)
      canvas.removeEventListener('lostpointercapture', release)
      canvas.removeEventListener('webglcontextlost', contextLost)
      element.removeEventListener('keydown', keydown)
      element.removeEventListener('blur', blur)
      delete element.dataset.ready
      delete element.dataset.grabbing
      texture.dispose()
      geometry.dispose()
      material.dispose()
      floorGeometry.dispose()
      floorMaterial.dispose()
      shadowTexture.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [image])

  return <div ref={host} className="satin-surface relative isolate w-full overflow-hidden" tabIndex={0}
    role="group" aria-label={alt + '. Hold and drag to gather the fabric. Use Space and arrow keys to interact.'}>
    <img className={'satin-fallback' + (ready ? ' is-ready' : '')} src={image} alt={alt} fetchPriority="high" draggable="false" />
  </div>
}
