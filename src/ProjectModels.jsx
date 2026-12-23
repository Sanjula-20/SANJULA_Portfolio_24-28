import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import { projects } from './content'
import { ContextGuard, ProjectObject, SceneBoundary } from './Scene'

function Exhibits({ stage, slots, hover, chosen, reduced, onReady }) {
  const groups = useRef([])
  const anchors = useRef([])
  const { camera, size, invalidate } = useThree()

  useLayoutEffect(() => {
    function measure() {
      const frame = stage.current.getBoundingClientRect()
      anchors.current = slots.current.map(slot => {
        const bounds = slot.getBoundingClientRect()
        return {
          x: bounds.left + bounds.width / 2 - frame.left - frame.width / 2,
          y: frame.height / 2 - (bounds.top + bounds.height / 2 - frame.top),
          scale: Math.min(bounds.width, bounds.height) / 4.65,
        }
      })
      invalidate()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(stage.current)
    slots.current.forEach(slot => observer.observe(slot))
    measure()
    return () => observer.disconnect()
  }, [stage, slots, invalidate])

  useEffect(() => {
    onReady(true)
    return () => onReady(false)
  }, [onReady])

  useEffect(() => { invalidate() }, [hover, chosen, reduced, invalidate])

  useFrame((state, delta) => {
    const target = anchors.current[chosen]
    let moving = chosen !== null || hover !== null
    const ease = (from, to) => {
      if (reduced || Math.abs(from - to) < .002) return to
      moving = true
      return MathUtils.damp(from, to, 12, Math.min(delta, .04))
    }
    camera.position.x = ease(camera.position.x, target ? target.x * .3 : 0)
    camera.position.y = ease(camera.position.y, target ? target.y * .35 : 0)
    camera.zoom = ease(camera.zoom, target ? 1.27 : 1)
    camera.updateProjectionMatrix()
    groups.current.forEach((group, index) => {
      const anchor = anchors.current[index]
      if (!group || !anchor) return
      const focused = index === (chosen ?? hover)
      group.position.set(anchor.x, ease(group.position.y, anchor.y + (focused && !reduced ? 6 : 0)), 0)
      group.rotation.set(.24, ease(group.rotation.y, focused ? -.23 + Math.sin(state.clock.elapsedTime * 4) * (reduced ? 0 : .22) : -.38), 0)
      group.scale.setScalar(ease(group.scale.x, anchor.scale * (focused ? 1.16 : 1)))
    })
    if (moving && !reduced) invalidate()
  })

  return <>
    <ambientLight intensity={1.4} />
    <directionalLight position={[-size.width / 3, 160, 380]} color="#ffe2b8" intensity={3.1} />
    <directionalLight position={[size.width / 3, 90, -170]} color="#e6a064" intensity={3.7} />
    {projects.map((project, index) => <group key={project.id} ref={node => { groups.current[index] = node }}>
      <ProjectObject id={project.id} color={project.color} />
    </group>)}
  </>
}

export default function ProjectModels({ onLost, ...props }) {
  const [ready, setReady] = useState(false)
  return <div className="exhibition-models" data-ready={ready} aria-hidden="true">
    <SceneBoundary onLost={onLost}>
      <Canvas orthographic camera={{ position: [0, 0, 450], near: .1, far: 1200 }}
        frameloop="demand" dpr={[1, 1.35]}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}>
        <ContextGuard onLost={onLost} />
        <Exhibits {...props} onReady={setReady} />
      </Canvas>
    </SceneBoundary>
  </div>
}
