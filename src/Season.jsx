// Season timeline drawn to scale around a central axis: every competition is a bar whose length is its
// real duration, hung above or below the axis on a stem from its start date. Ongoing ones run up to today.
import { competitions, daysOf, parseDate, TODAY } from './data'
import { Icon, Team } from './icons'

const YEAR = 2026
const FROM = new Date(YEAR, 8, 1) // 01/09
const TO = new Date(YEAR, 11, 21) // 21/12
const DAY = 86400000
const PX = 26 // px per day
const LANE = 74 // px per row, each side
const GAP = 34 // axis -> first row
const LABEL_W = 300 // a label may run past a short bar

const x = (date) => Math.round(((date - FROM) / DAY) * PX)
const width = x(TO)
const months = [8, 9, 10, 11].map((m) => ({ m, left: x(new Date(YEAR, m, 1)), label: ['SEP', 'OCT', 'NOV', 'DEC'][m - 8] }))

// by start date, each bar goes to whichever side has a free lane closest to the axis (ties alternate),
// so both sides stay balanced and labels never overlap
const bars = (() => {
  const ends = { up: [], down: [] }
  let last = 'down'
  return competitions
    .map((c) => {
      const start = parseDate(c.start)
      const end = c.end ? parseDate(c.end) : TODAY
      return { c, left: x(start), w: Math.max(x(end) - x(start), 14), days: daysOf(c) }
    })
    .sort((a, b) => a.left - b.left)
    .map((b) => {
      const free = (side) => {
        const i = ends[side].findIndex((e) => e <= b.left)
        return i === -1 ? ends[side].length : i
      }
      const u = free('up'), d = free('down')
      const side = u < d ? 'up' : d < u ? 'down' : last === 'up' ? 'down' : 'up'
      const lane = side === 'up' ? u : d
      ends[side][lane] = b.left + Math.max(b.w, LABEL_W) + 24
      last = side
      return { ...b, side, lane }
    })
})()
const upLanes = Math.max(1, ...bars.filter((b) => b.side === 'up').map((b) => b.lane + 1))
const downLanes = Math.max(1, ...bars.filter((b) => b.side === 'down').map((b) => b.lane + 1))
const AXIS = upLanes * LANE + GAP + 10 // y of the axis
const HEIGHT = AXIS + GAP + downLanes * LANE + 20
const fmt = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`

export default function Season({ t, tr, onOpen }) {
  return (
    <div className="g-viewport">
      <div className="g" style={{ width: width + 240, height: HEIGHT, '--axis': AXIS + 'px' }}>
        {months.map((mo) => (
          <div key={mo.m} className="g-month" style={{ left: mo.left }}>
            <span>{mo.label}</span>
          </div>
        ))}

        <div className="g-axis">
          <span className="g-axis-fill" style={{ width: x(TODAY) }} />
          {Array.from({ length: Math.floor(width / (PX * 7)) + 1 }, (_, i) => (
            <i key={i} className="g-tick" style={{ left: i * PX * 7 }} />
          ))}
        </div>

        <div className="g-today" style={{ left: x(TODAY) }}>
          <span>{t.today} · {fmt(TODAY)}</span>
        </div>

        {bars.map(({ c, left, w, side, lane, days }) => {
          const stem = GAP + lane * LANE
          const pos = side === 'up' ? { bottom: HEIGHT - AXIS + stem } : { top: AXIS + stem }
          return (
            <button
              key={c.id}
              className={`g-bar ${side} ${c.status}${w < 380 ? ' short' : ''}${c.podium ? ` podium p${c.podium}` : ''}`}
              style={{ left, ...pos, '--w': w + 'px', '--stem': stem + 'px' }}
              onClick={(e) => onOpen(c.id, e.currentTarget.querySelector('.g-track').getBoundingClientRect())}
            >
              <span className="g-track">
                <span className="g-stem" aria-hidden="true" />
                <span className="g-fill" />
                {c.podium ? (
                  // podium finish: a medal hangs at the finish line instead of the flag
                  <span className={`g-medal p${c.podium}`} aria-hidden="true"><Icon name="trophy" size={16} /><b>{c.podium}</b></span>
                ) : c.status === 'done' && (
                  // finished: a little checkered flag waves at the finish line
                  <span className="g-flag" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="24" height="24">
                      <g className="g-flag-cloth">
                        <rect x="6" y="3" width="14" height="9" rx="1" fill="#f3ead8" />
                        <path d="M6 3h3.5v4.5H6zM13 3h3.5v4.5H13zM9.5 7.5H13V12H9.5zM16.5 7.5H20V12h-3.5z" fill="#120e0b" />
                      </g>
                      <path d="M6 2v20" stroke="#ffb020" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </span>
                )}
              </span>
              <span className="g-label">
                <span className="g-icon"><Icon name={c.icon} size={18} /></span>
                <span>
                  <strong>{tr(c.name)}</strong>
                  <small>
                    {c.start} – {c.end ?? t.now} · {days} {t.days}
                    {c.team && <> · <Team n={c.team} size={12} /></>}
                  </small>
                </span>
              </span>
              <span className={`chip ${c.status}`}>
                {c.status === 'ongoing' && <span className="live" />}
                {tr(c.result)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
