// Project cover: the screenshot when there is one, otherwise generated art
// (glowing gradient + grid + monogram) so cards never look empty.
const accents = {
  circuitcraft: ['#ffb020', '#e4572e'],
  soundaware: ['#ffd27a', '#c2410c'],
  saigon3d: ['#e4572e', '#ffcf70'],
  onsite: ['#ffcf70', '#8a5a2b'],
  studylab: ['#f3ead8', '#ffb020'],
  waretrack: ['#ff8a3d', '#5a2a14'],
  fashion: ['#ff6b6b', '#ffb020'],
}

export function Cover({ p }) {
  if (p.image) return <img className="cover" src={p.image} alt={p.title} loading="lazy" />
  const [a, b] = accents[p.id] || ['#ffb020', '#e4572e']
  const mono = p.mono || p.title.split(' ').map((w) => w[0]).join('').slice(0, 2)
  return (
    <div className="cover cover-art" style={{ '--a': a, '--b': b }} aria-hidden="true">
      <span className="cover-blob" />
      <span className="cover-blob two" />
      <span className="cover-grid" />
      <span className="cover-mono">{mono}</span>
    </div>
  )
}
