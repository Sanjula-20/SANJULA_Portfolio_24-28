import { Component, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Color, MathUtils, Shape } from 'three'

const ringAngles = [[1.16, .4, -.26], [.78, -.68, .86], [1.34, .1, -.5]]
const planetColors = ['#b59aff', '#f6cef9', '#5578e0']
const trophyPositions = [-1.1, 0, 1.1]

function Metal({ color = '#a4a5d5', roughness = .19 }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={.92} envMapIntensity={1.52} />
}

function Ring({ radius = 2, thickness = .035, rotation, color, position }) {
  return <mesh rotation={rotation} position={position}><torusGeometry args={[radius, thickness, 12, 96]} /><Metal color={color} /></mesh>
}

function Orb({ radius = .22, position, color, wireframe = false }) {
  return <mesh position={position}><sphereGeometry args={[radius, 32, 20]} />
    {wireframe ? <meshBasicMaterial color={color} wireframe transparent opacity={.32} /> : <Metal color={color} />}
  </mesh>
}

function Block({ position, size, color, rotation }) {
  return <mesh position={position} rotation={rotation}><boxGeometry args={size} /><Metal color={color} roughness={.27} /></mesh>
}

function HomeObject({ compact, active }) {
  return <>
    <mesh rotation={[.2, -.4, .42]} scale={active ? 1.035 : 1}>
      <torusKnotGeometry args={[1.11, .37, compact ? 100 : 220, compact ? 20 : 48, 2, 3]} />
      <meshPhysicalMaterial color="#b1afdc" metalness={.93} roughness={.19} clearcoat={1} clearcoatRoughness={.15} envMapIntensity={1.75} />
    </mesh>
    {ringAngles.map((rotation, i) => <Ring key={i} radius={2.12 + i * .37} rotation={rotation} thickness={i === 0 ? .025 : .009} color={i === 0 ? '#bab3ff' : '#676388'} />)}
    <mesh rotation={[.67, -.5, .77]}>
      <torusGeometry args={[1.93, .041, 12, 120]} />
      <meshPhysicalMaterial color="#c4bfff" roughness={.17} metalness={.35} transparent opacity={.67} clearcoat={1} />
    </mesh>
    <Orb position={[-2.13, 1.52, -.25]} radius={.23} color="#c4b8ff" />
    <Orb position={[2.17, -.58, .4]} radius={.31} color="#abaaf2" />
    <Orb position={[1.6, 1.47, -1.1]} radius={.12} color="#e3d5ff" />
    <Orb position={[-1.7, -1.67, .2]} radius={.085} color="#a393f4" />
    <Orb position={[.96, -1.75, -.2]} radius={.125} color="#9684eb" />
  </>
}

const shield = new Shape()
shield.moveTo(-1.12, .9)
shield.quadraticCurveTo(-.52, .86, 0, 1.29)
shield.quadraticCurveTo(.52, .86, 1.12, .9)
shield.lineTo(1.06, -.12)
shield.quadraticCurveTo(.97, -.85, 0, -1.4)
shield.quadraticCurveTo(-.97, -.85, -1.06, -.12)
shield.closePath()

export function ProjectObject({ id, color = '#a49aff' }) {
  switch (id) {
    case 'studyshield':
      return <>
        <mesh position={[0, 0, -.16]}><extrudeGeometry args={[shield, { depth: .32, bevelSize: .1, bevelThickness: .08, bevelSegments: 2, curveSegments: 12 }]} /><Metal color={color} /></mesh>
        <Ring radius={.61} thickness={.055} position={[0, .09, .29]} color="#e9edff" />
        <Block position={[0, .27, .3]} size={[.065, .34, .06]} color="#f0ecff" />
        <Block position={[.12, .015, .31]} rotation={[0, 0, -.53]} size={[.32, .065, .06]} color="#f0ecff" />
      </>
    case 'lab-management':
      return <>
        <Block position={[0, -.85, 0]} size={[3.45, .24, 2.12]} color={color} />
        {[-1, 0, 1].map((x, i) => <group key={x} position={[x * 1.04, 0, 0]}>
          <Block position={[0, -.4, .3]} size={[.85, .55, .8]} color={color} />
          <Block position={[0, .34, -.1]} size={[.8, .65, .12]} color={i === 1 ? '#daeaff' : '#638cd3'} />
          <Block position={[0, .72, -.05]} size={[.38, .08, .25]} color="#c2f0ff" />
        </group>)}
        <Ring radius={2.1} position={[0, -.97, 0]} rotation={[Math.PI / 2, 0, 0]} color={color} />
      </>
    case 'spacebioexplorer':
      return <>
        <Orb radius={1.21} position={[0, 0, 0]} color={color} />
        <Orb radius={1.25} position={[0, 0, 0]} color="#dec3ff" wireframe />
        {ringAngles.map((rotation, i) => <Ring key={i} radius={1.6 + i * .26} rotation={rotation} color={planetColors[i]} thickness={.028} />)}
        <Orb radius={.26} position={[1.67, .83, .33]} color="#c8a4ff" />
        <Orb radius={.17} position={[-1.93, -.53, -.44]} color="#809bff" />
      </>
    case 'empowerher':
      return <>
        <Block position={[0, -.95, 0]} size={[3.45, .17, 2.75]} color={color} />
        {Array.from({ length: 12 }, (_, i) => {
          const height = .38 + ((i * 11) % 13) * .1
          return <Block key={i} size={[.42, height, .38]} position={[(i % 4 - 1.5) * .71, height / 2 - .82, (Math.floor(i / 4) - 1) * .68]} color={i % 3 === 0 ? '#ffc7de' : '#a45186'} />
        })}
        <Ring radius={1.53} position={[0, -.84, 0]} rotation={[Math.PI / 2, 0, 0]} color="#ffd1f1" />
        <group position={[.16, .58, .28]}>
          <Ring radius={.51} thickness={.15} rotation={[0, 0, 0]} color="#ffe0ef" />
          <mesh position={[0, -.51, 0]} rotation={[0, 0, Math.PI]}><coneGeometry args={[.45, .88, 24]} /><Metal color="#ff9cbd" /></mesh>
        </group>
      </>
    case 'hospital-management':
      return <>
        <Block position={[0, -.9, 0]} size={[3.35, .22, 2.25]} color={color} />
        <Block position={[0, -.26, 0]} size={[2.8, 1.1, 1.65]} color="#36736f" />
        <Block position={[0, .74, .55]} size={[1.52, .43, .42]} color={color} />
        <Block position={[0, .74, .56]} size={[.43, 1.52, .42]} color={color} />
        {[-.93, -.48, .48, .93].map(x => <Block key={x} position={[x, -.3, .84]} size={[.23, .3, .035]} color="#d2fff3" />)}
      </>
    case 'cbcs':
      return <>
        <Block position={[0, -.87, 0]} size={[3.5, .16, 2.35]} color={color} />
        <Block position={[0, .58, -.12]} size={[3, .2, 1.62]} color={color} />
        {[-1.18, -.59, 0, .59, 1.18].map(x => <mesh key={x} position={[x, -.12, .5]}><cylinderGeometry args={[.13, .16, 1.22, 16]} /><Metal color="#f7d7a5" /></mesh>)}
        <mesh position={[0, .99, -.1]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, .59]}><cylinderGeometry args={[0, .89, .68, 3]} /><Metal color={color} /></mesh>
      </>
    default: return null
  }
}

function SectionObject({ scene, project, index, compact, active }) {
  if (scene === 'home') return <HomeObject compact={compact} active={active} />
  if (project) return <ProjectObject id={project.id} color={project.color} />
  if (scene === 'about') return <>
    <Block size={[2.32, 2.82, .27]} color="#8e84ce" />
    <Block position={[0, 0, .16]} size={[2.12, 2.62, .11]} color="#272240" />
    <Ring radius={1.9} rotation={[1.15, .6, .1]} color="#b8a7fb" />
  </>
  if (scene === 'education' || scene === 'experience') return <>
    {['#633323', '#734325', '#8a4a30'].map((color, i) => <group key={color} position={[0, (i - 1) * .38 - .25, 0]} rotation={[0, (i - 1) * .14, 0]}>
      <Block size={[2.5 - i * .18, .29, 1.63]} color={color} />
      <Block position={[.07, 0, .79]} size={[2.19 - i * .18, .19, .07]} color="#e3bf87" />
      <Block position={[0, .14, .73]} size={[2.4 - i * .18, .03, .14]} color="#bb8d57" />
    </group>)}
    <mesh position={[.22, .37, .25]} rotation={[.06, -.16, -.08]} scale={[1, .66, 1]}>
      <cylinderGeometry args={[.44, .51, .32, 32]} /><Metal color="#b88150" roughness={.37} />
    </mesh>
    <Ring radius={1.8} rotation={[1.25, .24, 0]} color="#c08c58" />
  </>
  if (scene === 'achievements') return <>
    {trophyPositions.map((x, i) => <group key={x} position={[x, i === 1 ? .21 : -.24, 0]} rotation={[0, 0, (i - 1) * .09]} scale={i === index % 3 ? 1.18 : .87}>
      <mesh position={[0, .36, 0]}><cylinderGeometry args={[.42, .22, .58, 32, 1, true]} /><Metal color="#edc68d" /></mesh>
      <Ring radius={.3} thickness={.045} position={[0, .41, 0]} color="#ffe0a7" />
      <Block position={[0, -.16, 0]} size={[.21, .54, .21]} color="#ac85ae" />
      <Block position={[0, -.49, 0]} size={[.64, .13, .62]} color="#bc9ddd" />
    </group>)}
    <Ring radius={2} rotation={[1.55, .2, 0]} position={[0, -.85, 0]} color="#a993d4" />
  </>
  if (scene === 'journey') return <>
    {Array.from({ length: 7 }, (_, i) => <group key={i} position={[(i - 3) * .55, (i - 3) * .2, Math.sin(i) * .4]}>
      <Block size={[.49, .11, 1.25]} rotation={[0, .2 * i, 0]} color={i === index ? '#f1d7ff' : '#7066ab'} />
      <Orb radius={i === index ? .23 : .1} position={[0, .3, 0]} color="#c7b8ff" />
    </group>)}
  </>
  return <>
    <Ring radius={1.5} thickness={scene === 'contact' ? .17 : .046} rotation={[.4, -.4, .3]} color="#9397f8" />
    {ringAngles.map((rotation, i) => <Ring key={i} radius={1.7 + i * .29} rotation={rotation} color={planetColors[i]} />)}
    {scene === 'skills' && <Orb radius={.65} position={[0, 0, 0]} color="#887bff" wireframe />}
    <Orb radius={.18} position={[1.75, 1, 0]} color="#a5b3ff" />
    <Orb radius={.24} position={[-1.75, -.68, .2]} color="#c8affb" />
  </>
}

function Sculpture({ scene, project, index, pointer, active, reduced, compact }) {
  const model = useRef(null)
  const { camera } = useThree()
  const lighting = useMemo(() => new Color(project?.color ?? '#e3b17e'), [project?.color])

  useFrame((state, delta) => {
    const clock = state.clock.elapsedTime
    const position = pointer.current
    const isHome = scene === 'home'
    const targetDepth = isHome ? 7.6 : project ? 6.35 : 7
    camera.position.z = reduced ? targetDepth : MathUtils.damp(camera.position.z, targetDepth, 3.2, delta)
    if (reduced) return
    model.current.rotation.y = MathUtils.damp(model.current.rotation.y, position.x * .36 + position.drag + clock * (project ? .16 : .105), 3.4, delta)
    model.current.rotation.x = MathUtils.damp(model.current.rotation.x, position.y * .21 + .12, 4, delta)
    model.current.position.y = Math.sin(clock * .9) * .1
    model.current.position.z = MathUtils.damp(model.current.position.z, active ? .31 : 0, 5, delta)
  })

  return <>
    <ambientLight intensity={.4} />
    <directionalLight color={lighting} position={[3, 4, 3]} intensity={2.2} />
    <directionalLight color="#eaba89" position={[-3, 1, -3]} intensity={2} />
    <Environment resolution={compact ? 64 : 128} frames={1}>
      <Lightformer intensity={5} color="#fff0d9" position={[0, 4, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[5, 2, 1]} />
      <Lightformer intensity={4} color="#e6a263" position={[4, 0, 2]} rotation={[0, Math.PI / 2, 0]} scale={[2, 5, 1]} />
      <Lightformer intensity={6} color="#a95035" position={[-4, 0, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[1.5, 6, 1]} />
      <Lightformer intensity={2} color="#f6d3ac" position={[0, -3, 3]} rotation={[-.8, 0, 0]} scale={[3, 1, 1]} />
    </Environment>
    <group ref={model} scale={compact ? .79 : 1} rotation={[.12, -.18, 0]}>
      <SectionObject {...{scene, project, index, compact, active}} />
    </group>
  </>
}

export class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onLost() }
  render() { return this.state.failed ? null : this.props.children }
}

export function ContextGuard({ onLost }) {
  const { gl } = useThree()
  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [gl, onLost])
  return null
}

export default function Scene({ onLost, ...props }) {
  return <SceneBoundary onLost={onLost}>
    <Canvas frameloop={props.reduced ? 'demand' : 'always'} dpr={[1, props.compact ? 1.25 : 1.65]}
      camera={{ position: [0, 0, 7.6], fov: 45 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}>
      <ContextGuard onLost={onLost} />
      <Sculpture {...props} />
    </Canvas>
  </SceneBoundary>
}
