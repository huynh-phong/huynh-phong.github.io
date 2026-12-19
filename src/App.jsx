import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useLanyard } from 'react-use-lanyard'
import { competitions, profile, projects, ui } from './data'
import { Icon } from './icons'
import { Cover } from './Cover'
import Detail from './Detail'
import Season from './Season'
import { startMotion } from './motion'

const Lanyard = lazy(() => import('./Lanyard'))

const ongoing = competitions.filter((c) => c.status === 'ongoing')

function DiscordStatus({ id, t }) {
  const { status } = useLanyard({ userId: id, socket: true })
  if (!status) return null
  return <span className="presence">● Discord · {t.discord[status.discord_status]}</span>
}

// per-letter spans for animation, each word kept unbreakable
function Chars({ text }) {
  return text.split(' ').map((w, i) => (
    <span key={i} className="word">
      {[...w].map((c, j) => <span key={j} className="char">{c}</span>)}
    </span>
  ))
}

// per-word spans for the scroll-scrubbed highlight
const Words = ({ text }) => text.split(' ').map((w, i) => <span key={i} className="w">{w} </span>)

function Section({ no, title, id, t, className = '', children }) {
  return (
    <section id={id} className={`section ${className}`}>
      <span className="big-no" aria-hidden="true">{no}</span>
      <header className="section-head">
        <span className="round">{t.round} {no}</span>
        <h2 aria-label={title}><Chars text={title} /></h2>
      </header>
      {children}
    </section>
  )
}

// Icon link; with no href yet it still shows, dimmed, so the slot is ready for a link later.
const brandColor = { github: '#f3ead8', linkedin: '#0a66c2', facebook: '#1877f2', discord: '#5865f2', mail: '#ffb020', cv: '#e4572e', external: '#ffb020' }

function Social({ href, icon, label, soon }) {
  const style = { '--brand': brandColor[icon] }
  if (!href)
    return (
      <span className="social off" style={style} data-tip={`${label} · ${soon}`} aria-label={`${label} (${soon})`} data-magnet>
        <Icon name={icon} />
      </span>
    )
  const ext = !href.startsWith('mailto:')
  return (
    <a className="social" style={style} href={href} aria-label={label} data-tip={label} data-magnet {...(ext && { target: '_blank', rel: 'noreferrer' })}>
      <Icon name={icon} />
    </a>
  )
}

function Socials({ t }) {
  return (
    <div className="socials">
      <Social href={profile.github} icon="github" label="GitHub" soon={t.soon} />
      <Social href={profile.linkedin} icon="linkedin" label="LinkedIn" soon={t.soon} />
      <Social href={profile.facebook} icon="facebook" label="Facebook" soon={t.soon} />
      <Social href={profile.discord} icon="discord" label="Discord" soon={t.soon} />
      <Social href={profile.email && `mailto:${profile.email}`} icon="mail" label="Email" soon={t.soon} />
      <Social href={profile.cv} icon="cv" label="CV" soon={t.soon} />
    </div>
  )
}

// one contact method per row; shows "soon" until the link is filled in data.js
function ReachRow({ icon, label, href, soon }) {
  const value = href ? href.replace(/^(mailto:|https?:\/\/(www\.)?)/, '').replace(/\/$/, '') : soon
  const inner = (
    <>
      <span className="reach-icon"><Icon name={icon} size={20} /></span>
      <span className="reach-text"><b>{label}</b><small>{value}</small></span>
      <span className="reach-arrow"><Icon name="arrow" size={18} /></span>
    </>
  )
  const style = { '--brand': brandColor[icon] }
  if (!href) return <span className="reach-row off" style={style}>{inner}</span>
  const ext = !href.startsWith('mailto:')
  return <a className="reach-row" style={style} href={href} {...(ext && { target: '_blank', rel: 'noreferrer' })}>{inner}</a>
}

const clock = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' })
function LocalTime() {
  const [now, setNow] = useState(clock)
  useEffect(() => {
    const id = setInterval(() => setNow(clock()), 15000)
    return () => clearInterval(id)
  }, [])
  return now
}

const barcode = Array.from({ length: 30 }, (_, i) => 1 + ((i * 7 + 3) % 4))

// "Next round pass": the contact card as a boarding ticket
function Ticket({ t, tr }) {
  const k = t.ticket
  return (
    <div className="ticket" data-tilt>
      <div className="ticket-main">
        <div className="ticket-head">
          <img src="favicon.svg" width="26" height="26" alt="" />
          <span>{k.title}</span>
          <span className="ticket-no">No. 09</span>
        </div>
        <div className="ticket-route">
          <div><small>{k.from}</small><b>SGN</b><span>{tr(profile.location)}</span></div>
          <div className="ticket-path"><i /><Icon name="rocket" size={22} /></div>
          <div className="to"><small>{k.to}</small><b>YOU</b><span>{k.toVal}</span></div>
        </div>
        <dl className="ticket-grid">
          <div><dt>{k.seat}</dt><dd>{k.seatVal}</dd></div>
          <div><dt>{k.status}</dt><dd><span className="live ok" /> {k.statusVal}</dd></div>
          <div><dt>{k.local}</dt><dd><LocalTime /> · GMT+7</dd></div>
          <div><dt>{k.no}</dt><dd>HMP-2026-09</dd></div>
        </dl>
      </div>
      <div className="ticket-stub">
        <span className="barcode" aria-hidden="true">{barcode.map((w, i) => <i key={i} style={{ '--w': w * 2 + 'px' }} />)}</span>
        {profile.email ? (
          <a className="stub-btn" href={`mailto:${profile.email}`}>{t.sayHi}</a>
        ) : (
          <span className="stub-btn off" title={t.soon}>{t.sayHi}</span>
        )}
      </div>
    </div>
  )
}

const lanterns = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 37) % 100, delay: -(i * 1.7) % 14, dur: 12 + ((i * 5) % 9), size: 8 + ((i * 7) % 18), depth: 1 + (i % 3),
}))

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en')
  const t = ui[lang]
  const tr = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v)
  // canvas-drawn badge needs the web font loaded first
  const [fontsReady, setFontsReady] = useState(false)
  const [hasPhoto, setHasPhoto] = useState(true)
  const [open, setOpen] = useState(null) // { type: 'comp' | 'proj', id, rect }
  const first = useRef(true)

  useEffect(() => void document.fonts.ready.then(() => setFontsReady(true)), [])
  useEffect(() => {
    localStorage.setItem('lang', lang)
    document.documentElement.lang = lang
    // re-run motion so it picks up the re-rendered letters; play the loader intro only once
    const stop = startMotion({ intro: first.current })
    first.current = false
    return stop
  }, [lang])

  const show = (type, id) => (e) => setOpen({ type, id, rect: e.currentTarget.getBoundingClientRect() })
  const nav = ['about', 'season', 'projects', 'contact']

  return (
    <>
      <div className="loader" aria-hidden="true">
        <span className="loader-num">0</span>
        <span className="loader-label">{t.loading}</span>
      </div>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="progress" aria-hidden="true" />
      <canvas className="cursor-trail" aria-hidden="true" />
      <div className="cursor-ring" aria-hidden="true" />
      <div className="cursor" aria-hidden="true" />

      <nav className="nav">
        <a href="#top" className="logo"><img className="logo-mark" src="favicon.svg" alt="" width="34" height="34" />HMP<span>.</span></a>
        <div className="nav-links glass">
          {nav.map((id, i) => <a key={id} href={`#${id}`}>{t.nav[i]}</a>)}
        </div>
        <button className="lang" onClick={() => setLang(lang === 'en' ? 'vi' : 'en')} aria-label={lang === 'en' ? 'Chuyển sang tiếng Việt' : 'Switch to English'}>
          <span className={lang === 'en' ? 'on' : ''}>EN</span>
          <span className={lang === 'vi' ? 'on' : ''}>VI</span>
        </button>
      </nav>

      <header id="top" className="hero">
        <div className="lanterns" aria-hidden="true">
          {lanterns.map((l, i) => (
            <i key={i} data-depth={l.depth} style={{ left: l.left + '%', animationDelay: l.delay + 's', animationDuration: l.dur + 's', width: l.size, height: l.size * 1.3 }} />
          ))}
        </div>

        <div className="stage" aria-hidden="true">
          <span className="stage-no">09</span>
          <svg className="ring" viewBox="0 0 200 200">
            <defs><path id="circ" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
            <text><textPath href="#circ">CONTESTANT · UIT · SEASON 2026 · WEB · 3D · IoT · </textPath></text>
          </svg>
        </div>

        {/* full-hero canvas so the badge can swing anywhere without being clipped */}
        <div className="hero-3d">
          {fontsReady && (
            <Suspense fallback={null}>
              <Lanyard />
            </Suspense>
          )}
        </div>

        <div className="hero-text">
          <p className="kicker" data-fade><span className="live" /> {t.kicker}</p>
          <h1 aria-label={profile.name}>
            <span className="line"><Chars text="Huỳnh Mai" /></span>
            <span className="line accent"><Chars text="Phong." /></span>
          </h1>
          <p className="lead" data-fade>{tr(profile.tagline)}</p>
          <p className="meta" data-fade>{tr(profile.role)} · {tr(profile.location)}</p>
          {profile.discordId && <DiscordStatus id={profile.discordId} t={t} />}
          <div className="cta" data-fade>
            <a className="btn primary" href="#projects" data-magnet><span>{t.seeProjects}</span></a>
            <a className="btn" href="#contact" data-magnet><span>{t.contact}</span></a>
          </div>
          <div data-fade><Socials t={t} /></div>
        </div>

        <span className="hint">{t.hint}</span>
        <a href="#about" className="scroll-cue" aria-label="Scroll down"><span /></a>
      </header>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <span key={k}>
              {profile.skills.map((s) => <b key={s}>{s} <em>✦</em> </b>)}
            </span>
          ))}
        </div>
      </div>

      <div className="scoreboard">
        {[
          [competitions.length, '', t.stats[0], 'trophy'],
          [ongoing.length, '', t.stats[1], 'clock'],
          [2, 'Top ', t.stats[2], 'trophy'],
          [projects.length, '', t.stats[3], 'rocket'],
        ].map(([n, pre, label, icon]) => (
          // wrapper takes the scroll flip, the card keeps the hover tilt
          <div key={label} className="stat-wrap">
            <div className="stat glass" data-tilt>
              <span className="stat-icon"><Icon name={icon} size={22} /></span>
              <b data-count={n} data-prefix={pre}>{pre}{n}</b>
              <span>{label}</span>
              <i className="stat-bar" />
            </div>
          </div>
        ))}
      </div>

      <Section no="01" title={t.titles[0]} id="about" t={t}>
        <div className="about">
          <div className="about-main">
            {profile.about.map((p, i) => <p key={i} className="scrub"><Words text={tr(p)} /></p>)}
            <div className="now glass">
              <h3 className="sub"><span className="live" /> {t.nowDoing}</h3>
              <ul>{t.nowList.map((x, i) => <li key={x}><Icon name={['trophy', 'rocket', 'bulb'][i] ?? 'star'} size={18} />{x}</li>)}</ul>
            </div>
            <h3 className="sub">{t.coursework}</h3>
            <ul className="chips">{profile.coursework.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
          <div className="about-side">
            {hasPhoto && (
              <figure className="photo" data-tilt>
                <span className="photo-glow" />
                <img src={profile.avatar} alt={t.photo} onError={() => setHasPhoto(false)} />
                <figcaption>NO. 09 · HMP</figcaption>
              </figure>
            )}
            <dl className="facts">
              {[[t.facts[0], profile.birth, 'cake'], [t.facts[1], tr(profile.hometown), 'home'], [t.facts[2], tr(profile.location), 'pin'], [t.facts[3], tr(profile.school), 'school']].map(([k, v, icon]) => (
                <div key={k} className="fact glass">
                  <span className="fact-icon"><Icon name={icon} size={20} /></span>
                  <div><dt>{k}</dt><dd>{v}</dd></div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section no="02" title={t.titles[1]} id="season" t={t} className="season">
        <p className="tl-hint">{t.tapHint} <span>· {t.dragHint} →</span></p>
        <Season t={t} tr={tr} onOpen={(id, rect) => setOpen({ type: 'comp', id, rect })} />
      </Section>

      <Section no="03" title={t.titles[2]} id="projects" t={t}>
        <p className="tl-hint">{t.railHint} <span>· {t.dragHint} →</span></p>
        <div className="rail-viewport">
          <div className="rail">
            {projects.map((p, i) => (
              <button key={p.id} className="project glass" onClick={show('proj', p.id)}>
                <span className="project-cover"><Cover p={p} /></span>
                <span className="project-body">
                  <span className="pno">#{String(i + 1).padStart(2, '0')}</span>
                  <span className="badge">{tr(p.badge)}</span>
                  <span className="project-title">{p.title}</span>
                  <span className="project-desc">{tr(p.desc)}</span>
                  <span className="project-extra">
                    {tr(p.features).slice(0, 3).map((f) => <span key={f} className="pf">✦ {f}</span>)}
                  </span>
                  <span className="tags">{p.tags.map((tag) => <span key={tag}>{tag}</span>)}</span>
                </span>
                <span className="project-more">{t.open} →</span>
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section no="04" title={t.titles[3]} id="contact" t={t} className="contact">
        <div className="contact-grid">
          <div className="contact-copy">
            <p className="avail"><span className="live" /> {t.available}</p>
            <p className="contact-big" aria-label={t.contactBig}><Chars text={t.contactBig} /></p>
            <p className="contact-lead">{t.contactLead}</p>
            <h3 className="sub">{t.reach}</h3>
            <div className="reach">
              {[
                ['mail', 'Email', profile.email && `mailto:${profile.email}`],
                ['github', 'GitHub', profile.github],
                ['linkedin', 'LinkedIn', profile.linkedin],
                ['facebook', 'Facebook', profile.facebook],
                ['discord', 'Discord', profile.discord],
                ['cv', 'CV', profile.cv],
              ].map(([icon, label, href]) => <ReachRow key={icon} icon={icon} label={label} href={href} soon={t.soon} />)}
            </div>
          </div>
          <div className="ticket-wrap"><Ticket t={t} tr={tr} /></div>
        </div>
      </Section>

      <footer className="footer">
        <p className="footer-name" aria-hidden="true"><Chars text="MAI PHONG" /></p>
        <p>© 2026 {profile.name} · {t.footer}</p>
      </footer>

      {open && (
        <Detail
          key={open.type + open.id}
          item={open}
          t={t}
          tr={tr}
          onClose={() => setOpen(null)}
          onSwitch={(next) => setOpen({ ...next, rect: null })}
        />
      )}
    </>
  )
}
