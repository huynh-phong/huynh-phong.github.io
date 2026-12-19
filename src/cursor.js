// Custom cursor: glowing core + ring, soft lantern light following behind, a fading
// comet trail on a full-screen canvas, spark bursts on click, and press/ripple on buttons.
import gsap from 'gsap'

const PRESSABLE = '.btn, .social, .lang, .project, .mail, .scroll-cue, .tl-card, .dt-link, .dt-close, .stat, .reach-row, .stub-btn, .dt-nav button'

export function startCursor() {
  const cleanups = []
  const on = (el, ev, fn) => (el.addEventListener(ev, fn), cleanups.push(() => el.removeEventListener(ev, fn)))

  const core = document.querySelector('.cursor')
  const ring = document.querySelector('.cursor-ring')
  const canvas = document.querySelector('.cursor-trail')
  const ctx = canvas.getContext('2d')
  const resize = () => {
    canvas.width = innerWidth * devicePixelRatio
    canvas.height = innerHeight * devicePixelRatio
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
  }
  resize()
  on(window, 'resize', resize)

  const to = (el, d) => [gsap.quickTo(el, 'x', { duration: d, ease: 'power3' }), gsap.quickTo(el, 'y', { duration: d, ease: 'power3' })]
  const [cx, cy] = to(core, 0.08), [rx, ry] = to(ring, 0.35)

  const trail = [] // recent pointer points
  const sparks = [] // click particles
  let mx = -100, my = -100

  on(window, 'pointermove', (e) => {
    mx = e.clientX
    my = e.clientY
    cx(mx); cy(my); rx(mx); ry(my)
    trail.push({ x: mx, y: my, life: 1 })
    if (trail.length > 24) trail.shift()
  })

  on(window, 'pointerdown', (e) => {
    gsap.fromTo(ring, { scale: 0.6 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3, v = 2 + Math.random() * 4
      sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue: Math.random() < 0.5 ? '255,176,32' : '228,87,46' })
    }
    sparks.push({ x: e.clientX, y: e.clientY, ring: true, life: 1 })

    // pressable elements: squish + ripple from the click point
    const el = e.target.closest(PRESSABLE)
    if (el) {
      gsap.fromTo(el, { scale: 0.9 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.4)', overwrite: 'auto' })
      const r = el.getBoundingClientRect()
      const rip = document.createElement('span')
      rip.className = 'ripple'
      rip.style.left = e.clientX - r.left + 'px'
      rip.style.top = e.clientY - r.top + 'px'
      el.appendChild(rip)
      rip.addEventListener('animationend', () => rip.remove())
    }
  })

  // grow ring over interactive things
  const hoverSel = 'a, button, [data-tilt], .hero-3d'
  on(document, 'pointerover', (e) => document.body.classList.toggle('cursor-hover', !!e.target.closest(hoverSel)))
  on(document, 'pointerleave', () => gsap.to([core, ring], { opacity: 0, duration: 0.3 }))
  on(document, 'pointerenter', () => gsap.to([core, ring], { opacity: 1, duration: 0.3 }))

  let dirty = false
  const draw = () => {
    if (!trail.length && !sparks.length) {
      if (dirty) ctx.clearRect(0, 0, innerWidth, innerHeight), (dirty = false)
      return
    }
    dirty = true
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    // comet trail: tapered glowing segments
    ctx.lineCap = 'round'
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i]
      b.life -= 0.035
      const k = (i / trail.length) * Math.max(b.life, 0)
      ctx.strokeStyle = `rgba(255,176,32,${k * 0.8})`
      ctx.lineWidth = k * 8
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
    while (trail.length && trail[0].life <= 0) trail.shift()

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]
      s.life -= s.ring ? 0.035 : 0.025
      if (s.life <= 0) { sparks.splice(i, 1); continue }
      if (s.ring) {
        ctx.strokeStyle = `rgba(255,176,32,${s.life})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(s.x, s.y, (1 - s.life) * 60, 0, Math.PI * 2)
        ctx.stroke()
      } else {
        s.x += s.vx; s.y += s.vy; s.vy += 0.12; s.vx *= 0.97
        ctx.fillStyle = `rgba(${s.hue},${s.life})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, 2.5 * s.life + 0.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.shadowBlur = 0
  }
  gsap.ticker.add(draw)
  cleanups.push(() => gsap.ticker.remove(draw))

  return () => cleanups.forEach((f) => f())
}
