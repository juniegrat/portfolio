import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { svgJsx } from './anatomy-jsx.mjs'

// Use the same Anatomy kit revision as build-spring-bench.mjs.
const kitPath = process.argv[2]
if (!kitPath) throw new Error('Usage: node scripts/build-project-figures.mjs <path to iso-kit.mjs>')
const k = await import(pathToFileURL(resolve(kitPath)).href)

const station = { x: -7, y: -7, w: 246, d: 83, r: 5 }
const projection = k.fitProjection(k.boxCorners(station, -14, 34), 560, 222, {
  azimuth: 65,
  elevation: 31,
  pad: 10,
})
const bays = [3, 83, 163]
const plan = (x, y, w, d, r = 2) => ({ x, y, w, d, r })
const slab = (p, z, h, lit = false, bevel = 0.6) =>
  k.solidSvg(k.slabOf(p, z, h, projection, 4, bevel), { tone: 'mid', lit })
const line = (d, tone = 'lo') => k.lineSvg(d, { tone })
const outline = (p, z) => line(k.planOutline(p, z, projection, 4))
const trace = (points, z, tone = 'lo') => line(k.onTop(points, z, projection), tone)
const roundPart = (x, y, r, z, h, lit = false) =>
  k.solidSvg(k.cylinder(x, y, r, z, h, projection, 18), { tone: 'mid', lit, crease: 'none' })
const ring = (x, y, r, z) => line(k.ring(x, y, r, z, projection, 16))
const dots = (points, z, size = 0.75) =>
  k.dotsSvg(
    k.pointsAt(
      points.map(([x, y]) => [x, y, z]),
      projection,
    ),
    { size, tone: 'hi' },
  )

function platform(x) {
  const p = plan(x, 2, 67, 55, 3)
  return slab(p, 0, 3) + dots(k.corners(p, 3.5), 3)
}

function base() {
  const feet = k
    .corners(station, 8)
    .sort(
      ([ax, ay], [bx, by]) =>
        k.depthOf([ax, ay, 0], projection) - k.depthOf([bx, by, 0], projection),
    )
  const strip = plan(3, 63, 227, 7, 1)
  const ticks = k.topTicks(7, 226, 4, 5, strip.y, 0.9, [2.4, 4.8], projection)
  return [
    `<path class="iso-halo" d="${k.haloOf(station, -14, 1, projection)}"/>`,
    ...feet.map(([x, y]) => roundPart(x, y, 5.3, -13, 5)),
    slab(station, -8, 8, false, 1.4),
    outline(k.insetPlan(station, 2.4), 0),
    slab(strip, 0, 0.9, false, 0),
    line(ticks.minor),
    line(ticks.major, 'mid'),
    ...bays.map(platform),
  ].join('')
}

function folio(x, count = 3) {
  const sheets = Array.from({ length: count }, (_, i) =>
    slab(plan(x + 9 + i * 1.6, 9 + i * 1.4, 48, 37, 2.3), 3 + i * 2.8, 2.8, i === count - 1),
  )
  const offset = count - 1
  const left = x + 13 + offset * 1.6
  const top = 14 + offset * 1.4
  const height = 3 + count * 2.8
  return (
    sheets.join('') +
    [21, 33, 27, 35]
      .map((length, i) =>
        trace(
          [
            [left, top + i * 5],
            [left + length, top + i * 5],
          ],
          height,
          'mid',
        ),
      )
      .join('')
  )
}

function interfaceTile(x, product = false) {
  const tile = plan(x + 7, 9, 53, 39, 3)
  const panel = plan(x + 11, 12, 45, 28, 1.2)
  return [
    slab(plan(x + 13, 14, 41, 28, 2), 3, 7),
    slab(tile, 10, 4, true),
    outline(panel, 14),
    dots(
      [
        [x + 14, 43.5],
        [x + 18, 43.5],
        [x + 22, 43.5],
      ],
      14,
    ),
    outline(plan(x + 14, 16, product ? 19 : 12, 19, 1), 14),
    ...[19, 24, 29, 34].map((y) =>
      trace(
        [
          [x + 37, y],
          [x + 52, y],
        ],
        14,
        'mid',
      ),
    ),
  ].join('')
}

function cardRack(x) {
  const housing = plan(x + 8, 8, 51, 35, 3)
  return [
    slab(housing, 3, 15, true, 1.2),
    outline(k.insetPlan(housing, 3), 18),
    ...[5, 9, 13]
      .map((z) => k.segment([x + 12, 43, z], [x + 55, 43, z], projection))
      .map((d) => line(d)),
    ...[16, 29, 42].map((left) => slab(plan(x + left, 16, 8, 20, 1), 18, 3)),
    dots(
      [
        [x + 16, 12],
        [x + 50, 12],
      ],
      18,
    ),
  ].join('')
}

function catalog(x) {
  return [
    folio(x, 2),
    slab(plan(x + 34, 24, 22, 26, 2), 8.6, 4, true),
    outline(plan(x + 37, 27, 16, 20, 1), 12.6),
    ...[28, 32, 36, 40].map((y) =>
      trace(
        [
          [x + 38, y],
          [x + 51, y + 4],
        ],
        12.6,
        'mid',
      ),
    ),
  ].join('')
}

function records(x, count) {
  const tray = plan(x + 8, 9, 51, 40, 2.5)
  const slots = [
    [15, 16],
    [36, 16],
    [15, 31],
    [36, 31],
  ]
  return [
    slab(tray, 3, 4),
    ...slots.map(([dx, y], i) => {
      const card = plan(x + dx, y, 15, 10, 1)
      const isNew = i === 3
      return (
        outline(card, 7) +
        (i < count
          ? slab(card, 7, isNew ? 7 : 3, true) + dots([[x + dx + 4, y + 4]], isNew ? 14 : 10)
          : '')
      )
    }),
  ].join('')
}

function changeCard(x) {
  const stand = plan(x + 18, 14, 31, 31, 3)
  return [
    slab(stand, 3, 6),
    slab(k.insetPlan(stand, 4), 9, 5, true),
    trace(
      [
        [x + 26, 29.5],
        [x + 41, 29.5],
      ],
      14,
      'hi',
    ),
    trace(
      [
        [x + 33.5, 22],
        [x + 33.5, 37],
      ],
      14,
      'hi',
    ),
  ].join('')
}

function instrument(x) {
  const housing = plan(x + 8, 8, 51, 43, 3)
  const cx = x + 33.5
  const cy = 27.5
  const ticks = k.radialTicks(cx, cy, 13, 20, 5, 18.5, [1.5, 2.7], projection)
  return [
    slab(housing, 3, 9),
    roundPart(cx, cy, 15, 12, 6.5, true),
    line(ticks.minor, 'mid'),
    line(ticks.major, 'hi'),
    trace(
      [
        [cx, cy],
        [cx - 7, cy - 5],
      ],
      18.5,
      'hi',
    ),
    dots([[cx, cy]], 18.5),
    dots(
      [
        [x + 13, 45],
        [x + 54, 45],
      ],
      12,
    ),
  ].join('')
}

function verdictLever(x) {
  const housing = plan(x + 8, 8, 51, 43, 3)
  const gate = plan(x + 13, 19, 41, 18, 3)
  return [
    slab(housing, 3, 9),
    slab(gate, 12, 1.8),
    outline(k.insetPlan(gate, 2.4), 13.8),
    roundPart(x + 21, 28, 4, 13.8, 2),
    roundPart(x + 47, 28, 4, 13.8, 2),
    roundPart(x + 33, 28, 6, 13.8, 4.2, true),
    slab(plan(x + 30, 25.5, 20, 5, 1), 18, 2.5, true),
    roundPart(x + 47, 28, 4.1, 20.5, 3, true),
    dots(
      [
        [x + 13, 45],
        [x + 54, 45],
      ],
      12,
    ),
  ].join('')
}

function catalogTable(x) {
  const plate = plan(x + 8, 8, 51, 42, 3)
  const table = plan(x + 12, 13, 43, 32, 1)
  return [
    slab(plate, 3, 4, true),
    outline(table, 7),
    ...[18, 24, 30, 36, 42].map((y) =>
      trace(
        [
          [x + 12, y],
          [x + 55, y],
        ],
        7,
      ),
    ),
    ...[32, 44].map((column) =>
      trace(
        [
          [x + column, 13],
          [x + column, 45],
        ],
        7,
      ),
    ),
  ].join('')
}

function channel(x, system) {
  const recorder = plan(x + 8, 8, 51, 42, 3)
  const meter = plan(x + 32, 14, 21, 30, 1)
  return [
    slab(recorder, 3, 8, true),
    outline(meter, 11),
    ...[18, 23, 28, 33, 38].map((y, i) =>
      trace(
        [
          [x + 34, y],
          [x + 34 + (system ? [11, 15, 8, 12, 10] : [5, 8, 15, 9, 6])[i], y],
        ],
        11,
        'hi',
      ),
    ),
    roundPart(x + 19, 21, 6, 11, 3),
    ring(x + 19, 21, 3.5, 14),
    roundPart(x + 19, 38, 4, 11, 2),
  ].join('')
}

function timeline(x) {
  const deck = plan(x + 6, 7, 55, 43, 3)
  return [
    slab(deck, 3, 7),
    ...[14, 31].map((y, index) => {
      const lane = plan(x + 10, y, 47, 11, 1)
      return (
        outline(lane, 10) +
        [9, 18, 11]
          .map((width, i) =>
            slab(plan(x + 12 + [0, 12, 33][i], y + 2, width, 7, 1), 10, 2 + index, true),
          )
          .join('')
      )
    }),
  ].join('')
}

const scenes = {
  'design-library': [(x) => folio(x), (x) => interfaceTile(x), cardRack],
  kalunza: [catalog, (x) => interfaceTile(x, true), catalogTable],
  asm: [(x) => records(x, 3), (x) => records(x, 4), changeCard],
  'people-lens': [(x) => folio(x), instrument, verdictLever],
  parley: [(x) => channel(x, true), (x) => channel(x, false), timeline],
}

const assetDirectory = new URL('../src/components/figures/generated/', import.meta.url)
mkdirSync(assetDirectory, { recursive: true })

for (const [slug, parts] of Object.entries(scenes)) {
  const groups = parts.map((draw, index) => `  <g key="${index}">${svgJsx(draw(bays[index]))}</g>,`)
  writeFileSync(
    new URL(`${slug}.gen.tsx`, assetDirectory),
    [
      '// Generated by scripts/build-project-figures.mjs using the Anatomy geometry kit (MIT).',
      "import { ProjectAnatomy } from '../project-anatomy'",
      '',
      `const base = <g>${svgJsx(base())}</g>`,
      'const parts = [',
      ...groups,
      ']',
      '',
      'export default function Drawing({ selected }: { selected: number }) {',
      '  return <ProjectAnatomy base={base} parts={parts} selected={selected} />',
      '}',
      '',
    ].join('\n'),
  )
}
