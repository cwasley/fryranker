import type { Category } from './categories'
import type { BurgerBuild, Item } from './items'

// Colors are inline rather than CSS classes so the same markup works in the
// link-preview cards, which render outside the page stylesheet.
const INK = '#22140c'
const FRY = '#ffe089'
const SPECK = '#d62718'

type Cut =
  | 'classic'
  | 'shoestring'
  | 'thick'
  | 'crinkle'
  | 'seasoned'
  | 'waffle'
  | 'curly'
  | 'wedge'
  | 'tots'

export function cutOf(kind: string): Cut {
  const k = kind.toLowerCase()
  if (k.includes('waffle')) return 'waffle'
  if (k.includes('curly')) return 'curly'
  if (k.includes('wedge')) return 'wedge'
  if (k.includes('tots')) return 'tots'
  if (k.includes('crinkle')) return 'crinkle'
  if (k.includes('shoestring')) return 'shoestring'
  if (k.includes('thick') || k.includes('boardwalk')) return 'thick'
  if (k.includes('seasoned') || k.includes('cajun') || k.includes('nacho')) return 'seasoned'
  return 'classic'
}

const body = `fill="${FRY}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"`

const stick = (x: number, y: number, w: number, h: number, r = 0) =>
  `<rect ${body} x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w / 2.5, 2)}" transform="rotate(${r} ${x + w / 2} ${y + h})"/>`

function zig(x: number, y: number, w: number, h: number, r: number) {
  const n = 7
  const step = h / n
  let d = `M${x},${y}`
  for (let i = 1; i <= n; i++) d += ` L${x + (i % 2 ? -1.6 : 0)},${(y + i * step).toFixed(1)}`
  d += ` L${x + w},${y + h}`
  for (let i = n - 1; i >= 0; i--)
    d += ` L${x + w + (i % 2 ? 1.6 : 0)},${(y + i * step).toFixed(1)}`
  return `<path ${body} d="${d} Z" transform="rotate(${r} ${x + w / 2} ${y + h})"/>`
}

const classic = () =>
  stick(15, 15, 7, 34, -9) +
  stick(24, 10, 7, 40, -2) +
  stick(33, 12, 7, 38, 4) +
  stick(42, 17, 7, 33, 11)

const shapes: Record<Cut, () => string> = {
  classic,
  shoestring: () =>
    [0, 1, 2, 3, 4, 5, 6, 7]
      .map((i) => stick(13 + i * 5, 12 + (i % 3) * 3, 3.4, 38 - (i % 3) * 3, (i - 3.5) * 2.2))
      .join(''),
  thick: () => stick(12, 16, 10, 34, -6) + stick(24, 11, 10, 39, 0) + stick(36, 14, 10, 36, 7),
  crinkle: () => zig(15, 14, 7, 35, -8) + zig(27, 10, 7, 39, 0) + zig(39, 14, 7, 35, 8),
  seasoned: () =>
    classic() +
    [
      [20, 22],
      [29, 30],
      [37, 20],
      [45, 30],
      [27, 42],
      [40, 40],
      [33, 15],
    ]
      .map(([cx, cy]) => `<circle fill="${SPECK}" cx="${cx}" cy="${cy}" r="1.7"/>`)
      .join(''),
  waffle: () => {
    let holes = ''
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) holes += ` M${19 + c * 9},${19 + r * 9} h5 v5 h-5 Z`
    return `<path ${body} fill-rule="evenodd" transform="rotate(-10 32 32)" d="M16,12 h32 a4,4 0 0 1 4,4 v32 a4,4 0 0 1 -4,4 h-32 a4,4 0 0 1 -4,-4 v-32 a4,4 0 0 1 4,-4 Z${holes}"/>`
  },
  curly: () => {
    let d = ''
    for (let t = 0; t <= Math.PI * 4.4; t += 0.16) {
      const r = 2 + 1.75 * t
      d += `${d ? ' L' : 'M'}${(32 + r * Math.cos(t)).toFixed(1)},${(32 + r * Math.sin(t)).toFixed(1)}`
    }
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`
  },
  wedge: () =>
    [10, 25, 40]
      .map(
        (x, i) =>
          `<path ${body} transform="rotate(${(i - 1) * 8} ${x + 7} 50)" d="M${x},50 L${x + 4},14 Q${x + 12},11 ${x + 15},20 L${x + 14},50 Z"/>`
      )
      .join(''),
  tots: () =>
    [
      [12, 34],
      [34, 34],
      [23, 16],
    ]
      .map(([x, y]) => `<rect ${body} x="${x}" y="${y}" width="18" height="16" rx="6"/>`)
      .join(''),
}

const cup = 'M12,27 L52,27 L47.5,52 Q47,55 44,55 L20,55 Q17,55 16.5,52 Z'

const dipCup = (color: string) =>
  `<path fill="#ffffff" d="${cup}"/>` +
  `<path fill="${color}" d="M14.2,33 C20,29 26,35 32,31 C38,27 44,34 49.8,31 L47.5,52 Q47,55 44,55 L20,55 Q17,55 16.5,52 Z"/>` +
  `<path fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" d="${cup}"/>` +
  `<path fill="#d9d4c7" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" d="M10,26 L30,26 C39,25 46,18 49,10 Q51,6 55,8 Q58,10 56,14 C52,23 44,29 32,30 L10,30 Z"/>`

const BUN = '#f2a945'
const STEAMED = '#f7dca6'
const PATTY = '#6b3a1e'
const CHEESE = '#ffc531'
const LETTUCE = '#6cbf3c'
const TOMATO = '#d62718'
const BACON = '#b8432b'
const RING = '#f3cf86'
const SEED = '#fff6e5'

const outlined = (fill: string) =>
  `fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"`

/** One layer of a burger: its height, and how to draw it with its top at `y` between `l` and `r`. */
type Layer = { h: number; draw: (y: number, l: number, r: number) => string }

const bottomBun = (fill = BUN): Layer => ({
  h: 7,
  draw: (y, l, r) =>
    `<path ${outlined(fill)} d="M${l + 1},${y} H${r - 1} V${y + 3} Q${r - 1},${y + 7} ${r - 5},${y + 7} H${l + 5} Q${l + 1},${y + 7} ${l + 1},${y + 3} Z"/>`,
})

const topBun = (fill = BUN, seeds = true, h = 15): Layer => ({
  h,
  draw: (y, l, r) => {
    const mid = (l + r) / 2
    const base = y + h
    const dome = `<path ${outlined(fill)} d="M${l},${base - 2} C${l},${y + 2} ${l + 8},${y} ${mid},${y} C${r - 8},${y} ${r},${y + 2} ${r},${base - 2} Q${r},${base} ${r - 2},${base} H${l + 2} Q${l},${base} ${l},${base - 2} Z"/>`
    if (!seeds) return dome
    return (
      dome +
      [
        [-11, 6, -30],
        [-4, 4, -10],
        [4, 4, 10],
        [11, 6, 30],
        [-7, 9, -15],
        [1, 8, 0],
        [8, 9, 15],
      ]
        .map(
          ([dx, dy, rot]) =>
            `<ellipse fill="${SEED}" stroke="${INK}" stroke-width="0.8" cx="${mid + dx}" cy="${y + dy}" rx="1.9" ry="1.1" transform="rotate(${rot} ${mid + dx} ${y + dy})"/>`
        )
        .join('')
    )
  },
})

const middleBun: Layer = {
  h: 5,
  draw: (y, l, r) =>
    `<rect ${outlined(BUN)} x="${l + 1}" y="${y}" width="${r - l - 2}" height="5" rx="2.5"/>`,
}

const patty = (h = 7): Layer => ({
  h,
  draw: (y, l, r) =>
    `<rect ${outlined(PATTY)} x="${l - 1}" y="${y}" width="${r - l + 2}" height="${h}" rx="${h / 2}"/>`,
})

/** Thin and wider than the bun, with crisp, lacy edges. */
const smashPatty: Layer = {
  h: 5,
  draw: (y, l, r) =>
    `<path ${outlined(PATTY)} d="M${l - 3},${y + 1} L${l + 1},${y} H${r - 1} L${r + 3},${y + 1} L${r + 1},${y + 2.5} L${r + 4},${y + 3.5} L${r},${y + 5} H${l} L${l - 4},${y + 3.5} L${l - 1},${y + 2.5} Z"/>`,
}

/** A slider patty: the five holes that let it steam through. */
const sliderPatty: Layer = {
  h: 6,
  draw: (y, l, r) =>
    `<rect ${outlined(PATTY)} x="${l}" y="${y}" width="${r - l}" height="6" rx="2"/>` +
    [0.2, 0.35, 0.5, 0.65, 0.8]
      .map((t) => `<circle fill="${INK}" cx="${l + (r - l) * t}" cy="${y + 3}" r="0.9"/>`)
      .join(''),
}

const cheese: Layer = {
  h: 3,
  draw: (y, l, r) => {
    const b = y + 3.5
    return `<path ${outlined(CHEESE)} d="M${l - 1},${y} H${r + 1} V${b} H${r - 9} L${r - 12},${b + 5} L${r - 15},${b} H${l + 15} L${l + 12},${b + 4} L${l + 9},${b} H${l - 1} Z"/>`
  },
}

const lettuce: Layer = {
  h: 4,
  draw: (y, l, r) => {
    let d = `M${l - 3},${y + 4}`
    const n = 8
    const step = (r - l + 6) / n
    for (let i = 0; i < n; i++) {
      const x = l - 3 + i * step
      d += ` Q${(x + step / 2).toFixed(1)},${y - 2} ${(x + step).toFixed(1)},${y + 1.5}`
    }
    d += ` L${r + 3},${y + 4.5} H${l - 3} Z`
    return `<path ${outlined(LETTUCE)} d="${d}"/>`
  },
}

const tomato: Layer = {
  h: 4,
  draw: (y, l, r) =>
    `<rect ${outlined(TOMATO)} x="${l + 2}" y="${y}" width="${r - l - 4}" height="4.5" rx="2"/>`,
}

const bacon: Layer = {
  h: 4,
  draw: (y, l, r) => {
    const n = 6
    const step = (r - l + 8) / n
    const x = (i: number) => (l - 4 + i * step).toFixed(1)
    const bend = (i: number) => (i % 2 ? 2 : -2)
    let d = `M${x(0)},${y}`
    for (let i = 0; i < n; i++) d += ` Q${x(i + 0.5)},${y + bend(i)} ${x(i + 1)},${y}`
    d += ` L${x(n)},${y + 4}`
    for (let i = n - 1; i >= 0; i--) d += ` Q${x(i + 0.5)},${y + 4 + bend(i)} ${x(i)},${y + 4}`
    return (
      `<path ${outlined(BACON)} d="${d} Z"/>` +
      `<path fill="none" stroke="#f4c2a8" stroke-width="1" stroke-linecap="round" d="M${l + 2},${y + 2} H${r - 2}"/>`
    )
  },
}

/** Two onion rings poking out each side. */
const onionRings: Layer = {
  h: 5,
  draw: (y, l, r) =>
    [l + 6, r - 6]
      .map(
        (cx) =>
          `<ellipse ${outlined(RING)} cx="${cx}" cy="${y + 2.5}" rx="10" ry="3.2"/>` +
          `<ellipse fill="${PATTY}" cx="${cx}" cy="${y + 2.5}" rx="5" ry="1.2"/>`
      )
      .join(''),
}

const onionBits: Layer = {
  h: 2.5,
  draw: (y, l, r) =>
    [0.15, 0.38, 0.62, 0.85]
      .map(
        (t) =>
          `<rect fill="#ece3c8" stroke="${INK}" stroke-width="1" x="${l + (r - l) * t - 2.5}" y="${y}" width="5" height="3" rx="1.2"/>`
      )
      .join(''),
}

const builds: Record<BurgerBuild, { width: number; layers: Layer[] }> = {
  single: {
    width: 42,
    layers: [bottomBun(), patty(), cheese, tomato, lettuce, topBun()],
  },
  double: {
    width: 42,
    layers: [bottomBun(), patty(6), cheese, patty(6), cheese, lettuce, topBun()],
  },
  smash: {
    width: 40,
    layers: [bottomBun(), smashPatty, cheese, smashPatty, cheese, topBun(BUN, false)],
  },
  bacon: {
    width: 42,
    layers: [bottomBun(), patty(6), cheese, bacon, patty(6), cheese, bacon, topBun()],
  },
  decker: {
    width: 42,
    layers: [
      bottomBun(),
      patty(6),
      cheese,
      lettuce,
      middleBun,
      patty(6),
      lettuce,
      topBun(BUN, true, 13),
    ],
  },
  ring: {
    width: 42,
    layers: [bottomBun(), patty(), cheese, bacon, onionRings, topBun()],
  },
  slider: {
    width: 38,
    layers: [bottomBun(STEAMED), sliderPatty, onionBits, topBun(STEAMED, false, 13)],
  },
}

/** Layers are drawn bottom-up, so cheese drips over the patty beneath it. */
function burger(build: BurgerBuild) {
  const { width, layers } = builds[build]
  const l = 32 - width / 2
  const r = 32 + width / 2
  let y = 32 + layers.reduce((sum, layer) => sum + layer.h, 0) / 2
  let out = ''
  for (const layer of layers) {
    y -= layer.h
    out += layer.draw(y, l, r)
  }
  return `<g transform="translate(32 32) scale(1.2) translate(-32 -32)">${out}</g>`
}

/** The item's glyph as a standalone SVG document. */
export function glyphSvg(category: Category, item: Item) {
  const inner =
    category.key === 'sauces'
      ? dipCup(item.color ?? '#c8231a')
      : category.key === 'burgers'
        ? burger(item.build ?? 'single')
        : shapes[cutOf(item.kind)]()
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`
}
