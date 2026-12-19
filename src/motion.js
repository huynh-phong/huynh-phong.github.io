// All page motion in one place, driven by classes / data-attributes in App.jsx.
// Triggers are created top-to-bottom (pins affect everything below them) and refreshed
// again once fonts and the lazy 3D badge have changed the layout.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { startCursor } from './cursor'

gsap.registerPlugin(ScrollTrigger)

const q = (s) => gsap.utils.toArray(s)

// shared handle so the detail panel can pause smooth scrolling while open
export const scroller = { lenis: null }

export function startMotion({ intro = true } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(pointer: fine)').matches
  const wide = innerWidth > 900
  const cleanups = []
  const on = (el, ev, fn, opt) => (el.addEventListener(ev, fn, opt), cleanups.push(() => el.removeEventListener(ev, fn, opt)))
  if (reduce) return () => {}

  // smooth scroll
  const lenis = new Lenis({ lerp: 0.09 })
  scroller.lenis = lenis
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  cleanups.push(() => (gsap.ticker.remove(tick), lenis.destroy(), (scroller.lenis = null)))
  q('a[href^="#"]').forEach((a) => on(a, 'click', (e) => (e.preventDefault(), lenis.scrollTo(a.getAttribute('href'), { offset: -70, duration: 1.4 }))))

  const ctx = gsap.context(() => {
    // ---------- intro ----------
    const counter = { v: 0 }
    if (!intro) gsap.set('.loader', { display: 'none' })
    else gsap.timeline()
      .to(counter, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => (document.querySelector('.loader-num').textContent = Math.round(counter.v)) })
      .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' })
      .from('.hero .char', { yPercent: 120, rotate: 14, opacity: 0, stagger: 0.04, duration: 1, ease: 'expo.out' }, '-=0.5')
      .from('.hero-text [data-fade]', { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out' }, '-=0.7')
      .from('.stage-no', { scale: 0.6, opacity: 0, duration: 1.4, ease: 'expo.out' }, '-=1')
      .from('.ring', { scale: 0, rotate: -180, opacity: 0, duration: 1.4, ease: 'expo.out' }, '<')
      .from('.hero-3d', { yPercent: -60, opacity: 0, duration: 1.4, ease: 'elastic.out(1, 0.6)' }, '<0.1')
      .from('.nav, .scroll-cue, .hint', { opacity: 0, y: -20, stagger: 0.1, duration: 0.6 }, '-=1')

    // ring spins forever; scrolling spins it faster
    const spin = gsap.to('.ring', { rotate: 360, duration: 18, repeat: -1, ease: 'none' })

    // ---------- page-wide ----------
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
    const nav = document.querySelector('.nav')
    ScrollTrigger.create({
      start: 120, end: 'max',
      onUpdate: (s) => nav.classList.toggle('hide', s.direction === 1),
      onLeaveBack: () => nav.classList.remove('hide'),
    })

    // ---------- hero out ----------
    const heroOut = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    gsap.to('.hero-text', { yPercent: -25, opacity: 0, ease: 'none', scrollTrigger: heroOut })
    gsap.to('.stage-no', { yPercent: 40, scale: 1.3, ease: 'none', scrollTrigger: heroOut })
    gsap.to('.lanterns', { yPercent: -30, ease: 'none', scrollTrigger: heroOut })

    // ---------- marquee ----------
    const mq = gsap.to('.marquee-track', { xPercent: -50, repeat: -1, duration: 30, ease: 'none' })
    let boost = 1, dir = 1
    ScrollTrigger.create({
      onUpdate: (s) => {
        boost = Math.max(boost, 1 + Math.min(Math.abs(s.getVelocity()) / 250, 6))
        dir = s.direction === 1 ? 1 : -1
      },
    })
    const ease = () => {
      boost += (1 - boost) * 0.06 // decays back to normal speed
      mq.timeScale(boost * dir)
      spin.timeScale(boost)
    }
    gsap.ticker.add(ease)
    cleanups.push(() => gsap.ticker.remove(ease))

    // scrubbed enter + exit: blocks fly in near the bottom of the screen, hold, then leave near the top.
    // Durations are in px of scroll so the hold fills exactly the element's pass; works both directions.
    const vh = innerHeight
    const inOut = (trigger, targets, from, to, stagger = 0) => {
      const els = q(targets)
      if (!trigger || !els.length) return
      const d = vh * 0.3, spread = stagger * (els.length - 1)
      const hold = Math.max(0, vh + trigger.offsetHeight - 2 * (d + spread))
      gsap.timeline({ scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: 0.8 } })
        .from(els, { ...from, duration: d, stagger, ease: 'power2.out' })
        .to(els, { ...to, duration: d, stagger, ease: 'power2.in' }, `+=${hold}`)
    }
    const one = (s) => document.querySelector(s)

    // ---------- scoreboard: cards flip up in, tip back out ----------
    inOut(one('.scoreboard'), '.stat-wrap',
      { y: 160, rotateX: -80, scale: 0.8, opacity: 0 },
      { y: -120, rotateX: 60, scale: 0.85, opacity: 0 }, vh * 0.04)
    gsap.fromTo('.stat-bar', { scaleX: 0 }, { scaleX: 1, stagger: 0.12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.scoreboard', start: 'top 80%', end: 'bottom 15%', toggleActions: 'play reverse play reverse' } })
    // counters run again every time the board comes back into view
    q('[data-count]').forEach((el) => {
      const n = { v: 0 }, pre = el.dataset.prefix || ''
      el.textContent = pre + 0
      const run = () => gsap.fromTo(n, { v: 0 }, { v: +el.dataset.count, duration: 1.8, ease: 'power3.out', overwrite: true, onUpdate: () => (el.textContent = pre + Math.round(n.v)) })
      ScrollTrigger.create({ trigger: el, start: 'top 90%', end: 'bottom 10%', onEnter: run, onEnterBack: run })
    })

    // ---------- sections (in page order) ----------
    q('.section').forEach((sec) => {
      // giant outlined round number drifts through
      gsap.fromTo(sec.querySelector('.big-no'), { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } })
      // title letters rise, label slides, rule draws
      gsap.timeline({ scrollTrigger: { trigger: sec.querySelector('.section-head'), start: 'top 85%' } })
        .from(sec.querySelector('.round'), { x: -60, opacity: 0, duration: 0.6, ease: 'power3.out' })
        .from(sec.querySelectorAll('h2 .char'), { yPercent: 110, rotate: 10, opacity: 0, stagger: 0.03, duration: 0.8, ease: 'expo.out' }, '-=0.4')
        .from(sec.querySelector('.section-head'), { '--rule': 0, duration: 1, ease: 'expo.inOut' }, '<')
    })

    // ---------- about ----------
    q('.scrub').forEach((p) =>
      gsap.fromTo(p.querySelectorAll('.w'), { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } }),
    )
    // paragraphs fade back down as they leave the top
    q('.scrub').forEach((p) => gsap.to(p, { opacity: 0.15, y: -50, ease: 'none', scrollTrigger: { trigger: p, start: 'top 18%', end: 'bottom top', scrub: true } }))
    const about = one('#about')
    if (about) gsap.to(about.querySelector('.section-head'), { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: about.querySelector('.section-head'), start: 'top 12%', end: 'bottom -25%', scrub: true } })
    inOut(one('.now'), '.now', { x: -140, rotate: -4, opacity: 0 }, { x: 100, rotate: 3, opacity: 0 })
    inOut(one('.now'), '.now li', { x: -50, opacity: 0 }, { x: 40, opacity: 0 }, vh * 0.03)
    inOut(one('.chips'), '.chips li', { y: 50, scale: 0.5, rotate: (i) => (i % 2 ? 14 : -14), opacity: 0 }, { y: -40, scale: 0.6, opacity: 0 }, vh * 0.008)
    gsap.from('.photo', { clipPath: 'inset(100% 0 0 0 round 28px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.photo', start: 'top 85%', toggleActions: 'play none none reverse' } })
    gsap.from('.photo img', { scale: 1.3, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.photo', start: 'top 85%', toggleActions: 'play none none reverse' } })
    gsap.to('.photo', { scale: 0.86, opacity: 0, y: -60, ease: 'none', scrollTrigger: { trigger: '.photo', start: 'bottom 40%', end: 'bottom top', scrub: true } })
    inOut(one('.facts'), '.fact', { x: (i) => (i % 2 ? 90 : -90), y: 50, opacity: 0 }, { x: (i) => (i % 2 ? 60 : -60), y: -40, opacity: 0 }, vh * 0.03)

    // ---------- season: scaled timeline, pinned & scrolled sideways ----------
    // pinned horizontal scroll for a section; returns the tween to use as containerAnimation
    const sideways = (section, track) => {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth + innerWidth * 0.08)
      return gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
      })
    }
    const g = document.querySelector('.g')
    if (g) {
      const bars = q('.g-bar')
      if (fine && wide) {
        const move = sideways('#season', g)
        gsap.from('.g-axis-fill', { scaleX: 0, ease: 'none', scrollTrigger: { trigger: '#season', start: 'top top', end: () => '+=' + Math.max(1, g.scrollWidth - innerWidth), scrub: true } })
        bars.forEach((b) => {
          const up = b.classList.contains('up')
          gsap.timeline({ scrollTrigger: { trigger: b, containerAnimation: move, start: 'left 92%', toggleActions: 'play none none reverse' } })
            .from(b.querySelector('.g-stem'), { scaleY: 0, duration: 0.45, ease: 'power2.out' })
            .from(b.querySelector('.g-fill'), { scaleX: 0, duration: 0.9, ease: 'expo.out' }, '-=0.1')
            .from(b.querySelectorAll('.g-label, .chip'), { y: up ? 24 : -24, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'power3.out' }, '-=0.7')
            .from(b.querySelector('.g-flag, .g-medal'), { scale: 0, rotate: -40, duration: 0.6, ease: 'back.out(3)' }, '-=0.3')
        })
        gsap.from('.g-today', { scaleY: 0, transformOrigin: 'top', ease: 'none', scrollTrigger: { trigger: '.g-today', containerAnimation: move, start: 'left 95%', end: 'left 60%', scrub: true } })
      } else {
        // narrow: start the swipeable timeline at the first competition, not the empty start of September
        const vp = document.querySelector('.g-viewport')
        vp.scrollLeft = Math.min(...bars.map((b) => b.offsetLeft)) - 24
        gsap.timeline({ scrollTrigger: { trigger: '.g-viewport', start: 'top 80%' } })
          .from('.g-fill', { scaleX: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out' })
      }
    }

    // ---------- projects: sideways rail, centre card grows & shows more ----------
    const rail = document.querySelector('.rail')
    if (rail) {
      const cards = q('.rail .project')
      if (fine && wide) {
        const move = sideways('#projects', rail)
        cards.forEach((c) => {
          const setScale = gsap.quickTo(c, 'scale', { duration: 0.3, ease: 'power2.out' })
          ScrollTrigger.create({
            trigger: c, containerAnimation: move, start: 'left right', end: 'right left',
            onUpdate: (s) => {
              const k = 1 - Math.min(1, Math.abs(s.progress - 0.5) * 2) // 1 at centre, 0 at edges
              setScale(0.82 + 0.26 * k)
              c.classList.toggle('focus', k > 0.72)
            },
          })
        })
      } else {
        cards.forEach((c) => {
          c.classList.add('focus')
          inOut(c, c, { y: 100, scale: 0.9, opacity: 0 }, { y: -60, scale: 0.94, opacity: 0 })
        })
      }
    }

    // ---------- contact ----------
    // last section: entrance only (the page ends before it could scroll away); reverses when scrolled back up
    const replay = { toggleActions: 'play none none reverse' }
    if (one('.contact-grid')) {
      gsap.timeline({ scrollTrigger: { trigger: '.contact-grid', start: 'top 80%', ...replay } })
        .from('.avail', { scale: 0, opacity: 0, duration: 0.6, ease: 'back.out(2)' })
        .from('.contact-big .char', { yPercent: 100, opacity: 0, stagger: 0.02, duration: 0.8, ease: 'expo.out' }, '-=0.3')
        .from('.contact-lead', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out' }, '-=0.6')
        .from('.reach-row', { x: -60, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, '-=0.4')
      gsap.timeline({ scrollTrigger: { trigger: '.ticket-wrap', start: 'top 85%', ...replay } })
        .from('.ticket-wrap', { x: 180, y: 40, rotate: 14, opacity: 0, duration: 1.2, ease: 'expo.out' })
        .from('.ticket-stub', { x: 60, rotate: 10, duration: 1, ease: 'elastic.out(1, 0.5)' }, '-=0.9')
        .from('.ticket-route b', { yPercent: 110, stagger: 0.15, duration: 0.7, ease: 'expo.out' }, '-=0.9')
        .from('.ticket-grid > div', { y: 20, opacity: 0, stagger: 0.07, duration: 0.5, ease: 'power3.out' }, '-=0.6')
        .from('.barcode i', { scaleX: 0, stagger: 0.012, duration: 0.3 }, '-=0.6')
        .from('.stub-btn', { scale: 0, rotate: -120, duration: 1, ease: 'elastic.out(1, 0.5)' }, '-=0.5')
    }

    // generic reveals, in and out
    q('[data-reveal]').forEach((el) => inOut(el, el, { y: 70, opacity: 0 }, { y: -50, opacity: 0 }))

    // footer name rises letter by letter
    gsap.from('.footer-name .char', { yPercent: 100, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } })
  })
  cleanups.push(() => ctx.revert())

  // layout shifts after fonts / 3D badge load -> recompute trigger positions
  const refresh = () => ScrollTrigger.refresh()
  document.fonts.ready.then(refresh)
  on(window, 'load', refresh)
  const t = setTimeout(refresh, 2500)
  cleanups.push(() => clearTimeout(t))

  // email scramble on hover
  const mail = document.querySelector('[data-scramble]')
  if (mail) {
    const orig = mail.textContent, glyphs = '!<>-_\\/[]{}=+*^?#'
    on(mail, 'pointerenter', () => {
      const s = { p: 0 }
      gsap.to(s, {
        p: 1, duration: 0.8, ease: 'none',
        onUpdate: () => (mail.textContent = [...orig].map((c, i) => (i / orig.length < s.p ? c : glyphs[(Math.random() * glyphs.length) | 0])).join('')),
      })
    })
  }

  if (!fine) return () => cleanups.forEach((f) => f())

  cleanups.push(startCursor())

  // lanterns drift with the mouse (deeper = further)
  const lan = q('.lanterns i').map((el) => [gsap.quickTo(el, 'x', { duration: 1.2 }), +el.dataset.depth])
  on(window, 'pointermove', (e) => {
    const dx = e.clientX / innerWidth - 0.5
    lan.forEach(([to, d]) => to(dx * 40 * d))
  })

  // hero letters jump when hovered
  q('.hero .char').forEach((c) =>
    on(c, 'pointerenter', () =>
      gsap.timeline()
        .to(c, { yPercent: -25, scaleY: 1.15, color: '#e4572e', duration: 0.2, ease: 'power2.out' })
        .to(c, { yPercent: 0, scaleY: 1, clearProps: 'color', duration: 0.6, ease: 'bounce.out' }),
    ),
  )

  // magnetic buttons
  q('[data-magnet]').forEach((el) => {
    on(el, 'pointermove', (e) => {
      const r = el.getBoundingClientRect()
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4 })
    })
    on(el, 'pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' }))
  })

  // 3D tilt + glare on cards
  q('[data-tilt]').forEach((el) => {
    on(el, 'pointermove', (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
      gsap.to(el, { rotateY: (px - 0.5) * 16, rotateX: (0.5 - py) * 16, duration: 0.4, transformPerspective: 800 })
      el.style.setProperty('--gx', px * 100 + '%')
      el.style.setProperty('--gy', py * 100 + '%')
    })
    on(el, 'pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' }))
  })

  return () => cleanups.forEach((f) => f())
}
