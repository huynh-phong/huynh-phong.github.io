// Season timeline drawn to scale: every competition is a bar whose length is its real duration.
// Ongoing ones run up to "today" and trail off. Bars are packed into lanes so labels never overlap.
import { competitions } from './data'
import { Icon, Team } from './icons'

const YEAR = 2026
const TODAY = new Date(YEAR, 11, 1) // 01/12/2026
const FROM = new Date(YEAR, 8, 1) // 01/09
const TO = new Date(YEAR, 11, 21) // 21/12
const DAY = 86400000
const PX = 26 // px per day
const LANE = 96 // px per row

const parse = (s) => {
  const [d, m] = s.split('/').map(Number)
  return new Date(YEAR, m - 1, d)
}
const x = (date) => Math.round(((date - FROM) / DAY) * PX)
const width = x(TO)
const months = [8, 9, 10, 11].map((m) => ({ m, left: x(new Date(YEAR, m, 1)), label: ['SEP', 'OCT', 'NOV', 'DEC'][m - 8] }))

// place bars: greedy lanes by start date; a lane is free once the previous bar *and* its label have ended
const bars = (() => {
  const laneEnds = []
  return competitions
    .map((c) => {
      const start = parse(c.start)
      const end = c.end ? parse(c.end) : TODAY
      return { c, left: x(start), w: Math.max(x(end) - x(start), 14), days: Math.round((end - start) / DAY) + 1 }
    })
    .sort((a, b) => a.left - b.left)
    .map((b) => {
      const labelW = 300 // label may run past a short bar
      const reach = b.left + Math.max(b.w, labelW) + 24
      let lane = laneEnds.findIndex((e) => e <= b.left)
      if (lane === -1) lane = laneEnds.length
      laneEnds[lane] = reach
      return { ...b, lane }
    })
})()
const lanes = Math.max(...bars.map((b) => b.lane)) + 1

export default function Season({ t, tr, onOpen }) {
  return (
    <div className="g-viewport">
      <div className="g" style={{ width: width + 120, height: lanes * LANE + 70 }}>
        {months.map((mo) => (
          <div key={mo.m} className="g-month" style={{ left: mo.left }}>
            <span>{mo.label}</span>
          </div>
        ))}
        {/* week ticks */}
        {Array.from({ length: Math.floor(width / (PX * 7)) + 1 }, (_, i) => (
          <i key={i} className="g-tick" style={{ left: i * PX * 7 }} />
        ))}
        <div className="g-today" style={{ left: x(TODAY) }}>
          <span>{t.today} · 01/12</span>
        </div>

        {bars.map(({ c, left, w, lane, days }) => (
          <button
            key={c.id}
            className={`g-bar ${c.status}`}
            style={{ left, top: 54 + lane * LANE, '--w': w + 'px' }}
            onClick={(e) => onOpen(c.id, e.currentTarget.querySelector('.g-track').getBoundingClientRect())}
          >
            <span className="g-track">
              <span className="g-fill" />
              {c.status === 'done' && (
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
        ))}
      </div>
    </div>
  )
}
