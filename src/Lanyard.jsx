// Adapted from React Bits "Lanyard" (reactbits.dev). Card + strap textures are drawn on canvas
// instead of the original card.glb / lanyard.png, so the badge shows our own name.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { BallCollider, CuboidCollider, Physics, RigidBody, useRopeJoint, useSphericalJoint } from '@react-three/rapier'
import { MeshLineGeometry, MeshLineMaterial } from 'meshline'
import * as THREE from 'three'
import { profile } from './data'

extend({ MeshLineGeometry, MeshLineMaterial })

export default function Lanyard() {
  // stop rendering + physics while the hero is scrolled away: the biggest per-frame cost on the page
  const box = useRef()
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  return (
    <div className="lanyard" ref={box}>
      {/* smaller fov = bigger badge; phones keep the wider view so it stays in frame */}
      <Canvas camera={{ position: [0, 0, 30], fov: innerWidth > 900 ? 10 : 12 }} gl={{ alpha: true }} dpr={[1, 1.5]} frameloop={visible ? 'always' : 'never'}>
        <ambientLight intensity={Math.PI} />
        <Physics gravity={[0, -40, 0]} timeStep={1 / 60} paused={!visible}>
          <Band />
        </Physics>
        <Environment blur={0.75}>
          <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Canvas>
    </div>
  )
}

function useCanvasTexture(w, h, draw) {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 16
    draw(c.getContext('2d'), () => (tex.needsUpdate = true))
    return tex
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

function drawFront(ctx, refresh) {
  const W = 512, H = 720
  roundClip(ctx, W, H)
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#15110d')
  g.addColorStop(1, '#3a1a12')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#ffb020'
  ctx.fillRect(0, 0, W, 10)
  ctx.font = '700 26px "Be Vietnam Pro", sans-serif'
  ctx.fillStyle = '#b3a089'
  ctx.fillText('UIT · VNU-HCM', 40, 70)
  ctx.fillStyle = '#ffb020'
  ctx.fillText('NO. 09', W - 140, 70)

  const cx = W / 2, cy = 290, r = 130
  const avatar = () => {
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = '#2a221b'
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    ctx.fillStyle = '#f3ead8'
    ctx.font = '800 110px "Be Vietnam Pro", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('MP', cx, cy + 6)
    ctx.restore()
  }
  avatar()
  if (profile.avatar) {
    const img = new Image()
    img.onload = () => {
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.clip()
      // square crop around the face (upper-middle of a portrait photo)
      const side = Math.min(img.width, img.height) * 0.62
      const sx = Math.max(0, img.width * 0.5 - side / 2), sy = Math.max(0, img.height * 0.36 - side / 2)
      ctx.drawImage(img, sx, sy, side, side, cx - r, cy - r, r * 2, r * 2)
      ctx.restore()
      refresh()
    }
    img.src = profile.avatar
  }
  ctx.strokeStyle = '#ffb020'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(cx, cy, r + 8, 0, Math.PI * 2)
  ctx.stroke()

  ctx.textAlign = 'center'
  ctx.fillStyle = '#f3ead8'
  ctx.font = '800 50px "Be Vietnam Pro", sans-serif'
  ctx.fillText(profile.name, cx, 520)
  ctx.fillStyle = '#d9c9ad'
  ctx.font = '500 26px "Be Vietnam Pro", sans-serif'
  ctx.fillText('Computer Engineering', cx, 568)
  ctx.fillStyle = '#8a7a66'
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif'
  ctx.fillText('Ho Chi Minh City · Web · 3D · IoT', cx, 660)
}

function roundClip(ctx, w, h) {
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, 28)
  ctx.clip()
}

function drawBack(ctx) {
  roundClip(ctx, 512, 720)
  ctx.fillStyle = '#15110d'
  ctx.fillRect(0, 0, 512, 720)
  ctx.fillStyle = '#ffb020'
  ctx.textAlign = 'center'
  ctx.font = '800 64px "Be Vietnam Pro", sans-serif'
  ctx.fillText('HMP', 256, 360)
  ctx.fillStyle = '#8a7a66'
  ctx.font = '500 24px "Be Vietnam Pro", sans-serif'
  ctx.fillText('Drag me around 👋', 256, 420)
}

function drawStrap(ctx) {
  ctx.fillStyle = '#ffb020'
  ctx.fillRect(0, 0, 512, 64)
  ctx.fillStyle = '#15110d'
  ctx.font = '800 30px "Be Vietnam Pro", sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillText('HUỲNH MAI PHONG  •  UIT  •', 14, 34)
}

function Band({ maxSpeed = 50, minSpeed = 0 }) {
  const band = useRef(), fixed = useRef(), j1 = useRef(), j2 = useRef(), j3 = useRef(), card = useRef()
  const vec = new THREE.Vector3(), ang = new THREE.Vector3(), rot = new THREE.Vector3(), dir = new THREE.Vector3()
  const segmentProps = { type: 'dynamic', canSleep: true, colliders: false, angularDamping: 4, linearDamping: 4 }
  const front = useCanvasTexture(512, 720, drawFront)
  const back = useCanvasTexture(512, 720, drawBack)
  const strap = useCanvasTexture(512, 64, drawStrap)
  const [curve] = useState(() => new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]))
  const [dragged, drag] = useState(false)
  const [hovered, hover] = useState(false)
  // canvas spans the whole hero: hang the badge on the right on wide screens, centred on narrow ones
  const { viewport } = useThree()
  const [anchorX] = useState(() => (innerWidth > 900 ? viewport.width * 0.24 : 0))

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 1])
  useSphericalJoint(j3, card, [[0, 0, 0], [0, 1.45, 0]])

  useEffect(() => {
    if (!hovered) return
    document.body.style.cursor = dragged ? 'grabbing' : 'grab'
    return () => void (document.body.style.cursor = 'auto')
  }, [hovered, dragged])

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
      dir.copy(vec).sub(state.camera.position).normalize()
      vec.add(dir.multiplyScalar(state.camera.position.length()))
      ;[card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp())
      card.current?.setNextKinematicTranslation({ x: vec.x - dragged.x, y: vec.y - dragged.y, z: vec.z - dragged.z })
    }
    if (fixed.current) {
      ;[j1, j2].forEach((ref) => {
        if (!ref.current.lerped) ref.current.lerped = new THREE.Vector3().copy(ref.current.translation())
        const d = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(ref.current.translation())))
        // clamp: a long frame (tab hidden, slow load) would overshoot the lerp and blow up into NaN
        ref.current.lerped.lerp(ref.current.translation(), Math.min(1, Math.min(delta, 1 / 30) * (minSpeed + d * (maxSpeed - minSpeed))))
      })
      curve.points[0].copy(j3.current.translation())
      curve.points[1].copy(j2.current.lerped)
      curve.points[2].copy(j1.current.lerped)
      curve.points[3].copy(fixed.current.translation())
      band.current.geometry.setPoints(curve.getPoints(32))
      ang.copy(card.current.angvel())
      rot.copy(card.current.rotation())
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z })
    }
  })

  curve.curveType = 'chordal'
  strap.wrapS = strap.wrapT = THREE.RepeatWrapping

  return (
    <>
      <group position={[anchorX, 4, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...segmentProps}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...segmentProps}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...segmentProps}><BallCollider args={[0.1]} /></RigidBody>
        <RigidBody position={[2, 0, 0]} ref={card} {...segmentProps} type={dragged ? 'kinematicPosition' : 'dynamic'}>
          <CuboidCollider args={[0.86, 1.185, 0.04]} />
          <group
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e) => (e.target.releasePointerCapture(e.pointerId), drag(false))}
            onPointerDown={(e) => (e.target.setPointerCapture(e.pointerId), drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation()))))}
          >
            {/* rounded gold frame wrapping the card */}
            <RoundedBox args={[1.74, 2.39, 0.08]} radius={0.1} smoothness={6}>
              <meshPhysicalMaterial color="#ffb020" metalness={0.85} roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
            </RoundedBox>
            <mesh position={[0, 0, 0.041]}>
              <planeGeometry args={[1.6, 2.25]} />
              <meshPhysicalMaterial map={front} transparent alphaTest={0.5} clearcoat={1} clearcoatRoughness={0.15} roughness={0.7} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0, -0.041]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.6, 2.25]} />
              <meshPhysicalMaterial map={back} transparent alphaTest={0.5} clearcoat={1} clearcoatRoughness={0.15} roughness={0.7} metalness={0.2} />
            </mesh>
            {/* metal clip where the strap attaches */}
            <mesh position={[0, 1.28, 0]}>
              <boxGeometry args={[0.3, 0.16, 0.06]} />
              <meshStandardMaterial color="#cbd5e1" metalness={1} roughness={0.3} />
            </mesh>
          </group>
        </RigidBody>
      </group>
      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial color="white" depthTest={false} resolution={[1000, 1000]} useMap map={strap} repeat={[-3, 1]} lineWidth={1} />
      </mesh>
    </>
  )
}
