// Detail panel for a competition or a project. Opens by growing out of the clicked card
// (clip-path from its rect), staggers the content in, and shrinks back into it on close.
import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { competitions, daysOf, profile, projects } from './data'
import { Icon, Team } from './icons'
import { scroller } from './motion'
import { Cover } from './Cover'

// "AISC'26" -> AISC, "IT Consultant Challenge 2026" -> ICC: big letters for the generated cover
const monoOf = (name) => {
  const words = name.replace(/['’]\d+|\b\d+\b/g, '').split(/[\s-]+/).filter(Boolean)
  return words.length === 1 ? words[0].slice(0, 6) : words.map((w) => w[0]).join('').slice(0, 3)
}
const initials = (name) => name.split(' ').map((w) => w[0]).join('').slice(-2).toUpperCase()

export default function Detail({ item, onClose, onSwitch, t, tr }) {
  const root = useRef(), panel = useRef(), closeBtn = useRef()
  const comp = item.type === 'comp' ? competitions.find((c) => c.id === item.id) : null
  const proj = item.type === 'proj' ? projects.find((p) => p.id === item.id) : null

  // grow out of the origin rect
  useLayoutEffect(() => {
    const r = item.rect, W = innerWidth, H = innerHeight
    const from = r ? `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round 20px)` : 'inset(50% 50% 50% 50% round 20px)'
    const ctx = gsap.context(() => {
      gsap.timeline()
        .fromTo('.dt-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.4 })
        .fromTo(panel.current, { clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.7, ease: 'expo.inOut' }, 0)
        .from('.dt-anim', { y: 40, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out' }, 0.45)
        .from('.dt-hero', { scale: 1.15, opacity: 0, duration: 1.2, ease: 'expo.out' }, 0.2)
        .from('.dt-journey li.on > i', { scale: 0, stagger: 0.15, duration: 0.5, ease: 'back.out(3)' }, 0.8)
    }, root)
    return () => ctx.revert()
  }, [item])

  const close = () => {
    const r = item.rect, W = innerWidth, H = innerHeight
    gsap.timeline({ onComplete: onClose })
      .to(root.current.querySelectorAll('.dt-anim'), { opacity: 0, y: -20, stagger: 0.02, duration: 0.2 })
      .to(panel.current, { clipPath: r ? `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round 20px)` : 'inset(50% 50% 50% 50% round 20px)', duration: 0.55, ease: 'expo.inOut' }, 0.1)
      .to(root.current.querySelector('.dt-backdrop'), { opacity: 0, duration: 0.3 }, '-=0.25')
  }
  const closeRef = useRef(close)
  closeRef.current = close

  useEffect(() => {
    scroller.lenis?.stop()
    const prev = document.activeElement
    closeBtn.current?.focus()
    const onKey = (e) => e.key === 'Escape' && closeRef.current()
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      scroller.lenis?.start()
      prev?.focus?.()
    }
  }, [])

  const related = comp?.project && projects.find((p) => p.id === comp.project)
  const d = t.dt

  // competition view: every section falls back to a placeholder until data.js has it
  const ci = comp ? competitions.indexOf(comp) : -1
  const prevC = competitions[ci - 1], nextC = competitions[ci + 1]
  const stages = comp
    ? comp.stages ?? comp.rounds.map((name, i) => ({ name, on: i < comp.reached, lit: i < comp.reached - 1, result: i === comp.reached - 1 ? comp.result : null }))
    : []
  const members = comp
    ? comp.members ?? Array.from({ length: comp.team || 1 }, (_, i) => (i === 0 ? { name: profile.name, me: true } : { name: `${d.mate} ${i + 1}` }))
    : []
  const links = comp
    ? [
        { key: 'slides', icon: 'cv', label: d.slides, url: comp.slides },
        { key: 'video', icon: 'external', label: d.video, url: comp.video },
        { key: 'post', icon: 'mail', label: d.post, url: comp.post },
      ]
    : []
  const builtFor = proj?.comp && competitions.find((c) => c.id === proj.comp)

  return (
    <div className="dt" ref={root} role="dialog" aria-modal="true" aria-label={comp ? tr(comp.name) : proj.title}>
      <div className="dt-backdrop" onClick={close} />
      <div className={`dt-panel${comp ? ' wide' : ''}`} ref={panel}>
        {/* close sits on the panel, outside the scrolling area, so it never drifts over the title */}
        <button className="dt-close" ref={closeBtn} onClick={close} aria-label={t.close}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div className="dt-inner" data-lenis-prevent>

          {comp && (
            <>
              <div className="dt-hero" aria-hidden="true">
                <Cover p={{ id: comp.project || comp.id, title: tr(comp.name), mono: monoOf(tr(comp.name)), image: comp.cover }} />
              </div>
              <div className="dt-head">
                <p className="dt-kicker dt-anim">
                  <span className="dt-icon"><Icon name={comp.icon} size={22} /></span>
                  <span className={`chip ${comp.status}`}>{comp.status === 'ongoing' ? <><span className="live" /> {t.live}</> : t.done}</span>
                  <span>{comp.start} – {comp.end ?? t.now}</span>
                </p>
                <h2 className="dt-title dt-anim">{tr(comp.name)}</h2>
                <p className="dt-track dt-anim">
                  {comp.track && <span>{tr(comp.track)}</span>}
                  <span className="dt-org"><Icon name="landmark" size={15} /> {comp.org ? tr(comp.org) : `${d.org} · ${d.pending}`}</span>
                </p>
              </div>

              {/* quick numbers */}
              <div className="dt-stats">
                <div className={`dt-stat glass dt-anim dt-result${comp.podium ? ` podium p${comp.podium}` : ''}`}>
                  {comp.podium && <span className="dt-medal"><Icon name="trophy" size={24} /></span>}
                  <small>{t.result}</small>
                  <b>{tr(comp.result)}</b>
                </div>
                <div className="dt-stat glass dt-anim"><small><Icon name="calendar" size={14} /> {t.duration}</small><b>{daysOf(comp)} {t.days}</b></div>
                <div className="dt-stat glass dt-anim"><small><Icon name="users" size={14} /> {d.teams}</small><b>{comp.teams ?? '—'}</b></div>
                <div className="dt-stat glass dt-anim"><small><Icon name="star" size={14} /> {d.rank}</small><b>{comp.rank ?? '—'}</b></div>
              </div>

              <div className="dt-body">
                <div className="dt-main">
                  <section className="dt-box glass dt-anim">
                    <h3 className="dt-h"><Icon name="rocket" size={16} /> {d.journey}</h3>
                    <ol className="dt-journey">
                      {stages.map((s, i) => (
                        <li key={i} className={`${s.on ? 'on' : ''}${s.lit ? ' lit' : ''}`}>
                          <i />
                          <div className="dt-j-head">
                            <b>{tr(s.name)}</b>
                            {s.date && <small>{s.date}</small>}
                            {s.result && <span className="chip">{tr(s.result)}</span>}
                          </div>
                          {s.did ? <p>{tr(s.did)}</p> : <p className="dt-pending">{s.on ? d.pending : d.notReached}</p>}
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section className="dt-box glass dt-anim">
                    <h3 className="dt-h"><Icon name="bulb" size={16} /> {d.story}</h3>
                    <p className="dt-desc">{tr(comp.desc)}</p>
                    <div className="dt-story">
                      {[['problem', 'briefcase'], ['solution', 'bulb'], ['impact', 'trophy']].map(([k, icon]) => (
                        <div key={k}>
                          <small><Icon name={icon} size={14} /> {d[k]}</small>
                          {comp[k] ? <p>{tr(comp[k])}</p> : <p className="dt-pending">{d.pending}</p>}
                        </div>
                      ))}
                    </div>
                  </section>

                  <blockquote className="dt-quote glass dt-anim">
                    <small>{d.lesson}</small>
                    {comp.lesson ? <p>{tr(comp.lesson)}</p> : <p className="dt-pending">{d.pending}</p>}
                  </blockquote>
                </div>

                <aside className="dt-side">
                  <section className="dt-box glass dt-anim">
                    <h3 className="dt-h"><Icon name="users" size={16} /> {d.team}</h3>
                    <ul className="dt-members">
                      {members.map((m, i) => (
                        <li key={i} className={m.me ? 'me' : ''}>
                          <span className="dt-avatar">{m.me ? <Icon name="user" size={18} /> : initials(m.name)}</span>
                          <span><b>{m.name}</b><small>{m.role ? tr(m.role) : d.pending}</small></span>
                          {m.me && <em>{d.you}</em>}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="dt-box glass dt-anim">
                    <h3 className="dt-h"><Icon name="cv" size={16} /> {d.skills}</h3>
                    {comp.tags ? <ul className="tags">{comp.tags.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="dt-pending">{d.pending}</p>}
                  </section>

                  <section className="dt-box glass dt-anim">
                    <h3 className="dt-h"><Icon name="external" size={16} /> {d.links}</h3>
                    <div className="dt-links">
                      {links.map((l) =>
                        l.url ? (
                          <a key={l.key} className="btn" href={l.url} target="_blank" rel="noreferrer"><Icon name={l.icon} size={16} /> {tr(l.label)}</a>
                        ) : (
                          <span key={l.key} className="btn off" title={t.soon}><Icon name={l.icon} size={16} /> {tr(l.label)}</span>
                        ),
                      )}
                    </div>
                    {related && (
                      <button className="dt-link glass" onClick={() => onSwitch({ type: 'proj', id: related.id })}>
                        <small>{t.related}</small>
                        <b>{related.title} →</b>
                      </button>
                    )}
                  </section>
                </aside>
              </div>

              <section className="dt-gallery-wrap dt-anim">
                <h3 className="dt-h"><Icon name="image" size={16} /> {d.gallery}</h3>
                <div className="dt-gallery">
                  {comp.gallery?.length
                    ? comp.gallery.map((src) => <img key={src} src={src} alt={tr(comp.name)} loading="lazy" />)
                    : [d.photo1, d.photo2, d.photo3].map((x) => (
                        <span key={x} className="dt-ph"><Icon name="image" size={26} /><small>{x}</small></span>
                      ))}
                </div>
              </section>

              {/* walk the season without closing */}
              <nav className="dt-nav dt-anim">
                {prevC ? (
                  <button className="glass" onClick={() => onSwitch({ type: 'comp', id: prevC.id })}><small>← {d.prev}</small><b>{tr(prevC.name)}</b></button>
                ) : <span />}
                {nextC && (
                  <button className="glass next" onClick={() => onSwitch({ type: 'comp', id: nextC.id })}><small>{d.next} →</small><b>{tr(nextC.name)}</b></button>
                )}
              </nav>
            </>
          )}

          {proj && (
            <>
              <div className="dt-cover dt-anim"><Cover p={proj} /></div>
              <p className="dt-kicker dt-anim"><span className="chip">{tr(proj.badge)}</span></p>
              <h2 className="dt-title dt-anim">{proj.title}</h2>
              <p className="dt-desc dt-anim">{tr(proj.desc)}</p>
              <h3 className="sub dt-anim">{t.features}</h3>
              <ul className="dt-features">
                {tr(proj.features).map((f) => <li key={f} className="dt-anim"><span>✦</span>{f}</li>)}
              </ul>
              <h3 className="sub dt-anim">{t.stack}</h3>
              <ul className="tags dt-anim">{proj.tags.map((x) => <li key={x}>{x}</li>)}</ul>
              <div className="dt-actions dt-anim">
                {builtFor && (
                  <button className="dt-link glass" onClick={() => onSwitch({ type: 'comp', id: builtFor.id })}>
                    <small>{t.fromComp}</small>
                    <b>{tr(builtFor.name)} →</b>
                  </button>
                )}
                {[['demo', 'external', 'Demo'], ['repo', 'github', 'Code']].map(([k, icon, label]) =>
                  proj[k] ? (
                    <a key={k} className="btn" href={proj[k]} target="_blank" rel="noreferrer"><Icon name={icon} /> {label}</a>
                  ) : (
                    <span key={k} className="btn off" title={t.soon}><Icon name={icon} /> {label}</span>
                  ),
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
