import { useInView, useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { useIntl } from 'react-intl'
import { anchorArt, carriageArt, frameArt } from './generated/spring-bench-art.gen'
import { springBench } from './spring-bench.gen'

const INITIAL_POSITION = 24
const SPRING = { mass: 1, stiffness: 115, damping: 12, restDelta: 0.02 }
const [AXIS_X, AXIS_Y] = springBench.axis

function slide(position: number) {
  return `translate(${AXIS_X * position} ${AXIS_Y * position})`
}

function coilPath(position: number, target: number) {
  const [startX, startY] = springBench.springStart
  const [endX, endY] = springBench.springEnd
  const start = [startX + AXIS_X * position, startY + AXIS_Y * position]
  const end = [endX + AXIS_X * target, endY + AXIS_Y * target]
  const travel = target - position
  // The straight leads stay attached to the two housings as the coil stretches.
  const lead = Math.min(7, (springBench.springSpan + travel) / 4)
  const coilStartX = start[0] + AXIS_X * lead
  const coilStartY = start[1] + AXIS_Y * lead
  const coilTravelX = end[0] - AXIS_X * lead - coilStartX
  const coilTravelY = end[1] - AXIS_Y * lead - coilStartY
  const coils = springBench.coil.map(([fraction, dx, dy]) => {
    const x = coilStartX + fraction * coilTravelX + dx
    const y = coilStartY + fraction * coilTravelY + dy
    return `L${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return `M${start.join(' ')}${coils.join('')}L${end.join(' ')}`
}

const INITIAL_TRANSFORM = slide(INITIAL_POSITION)
const INITIAL_COIL = coilPath(INITIAL_POSITION, INITIAL_POSITION)

export default function SpringBenchDemo() {
  const intl = useIntl()
  const id = useId()
  const [target, setTarget] = useState(INITIAL_POSITION)
  const targetRef = useRef(INITIAL_POSITION)
  const stage = useRef<HTMLElement>(null)
  const cart = useRef<SVGGElement>(null)
  const coil = useRef<SVGPathElement>(null)
  const readout = useRef<HTMLOutputElement>(null)
  const visible = useInView(stage, { initial: true })
  const reducedMotion = useReducedMotion()
  const carriage = useSpring(INITIAL_POSITION, SPRING)

  function millimetres(value: number) {
    return intl.formatNumber(value, {
      style: 'unit',
      unit: 'millimeter',
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
    })
  }

  function draw(position: number) {
    cart.current?.setAttribute('transform', slide(position))
    coil.current?.setAttribute('d', coilPath(position, targetRef.current))
    const value = millimetres(Math.abs(position) < 0.05 ? 0 : position)
    if (readout.current && readout.current.value !== value) readout.current.value = value
  }

  useMotionValueEvent(carriage, 'change', draw)

  useEffect(() => {
    if (!visible || reducedMotion) carriage.jump(targetRef.current)
  }, [carriage, reducedMotion, visible])

  function moveAnchor(value: number) {
    targetRef.current = value
    setTarget(value)
    if (reducedMotion || !visible) carriage.jump(value)
    else carriage.set(value)
    draw(carriage.get())
  }

  return (
    <figure
      ref={stage}
      className="spring-bench not-prose my-8 overflow-hidden rounded-frame border border-line bg-raised"
      aria-labelledby={`${id}-title`}
    >
      <figcaption className="flex flex-col gap-1 px-4 pt-4 sm:px-5">
        <span id={`${id}-title`} className="font-medium text-ink">
          {intl.formatMessage({ id: 'springBench.title' })}
        </span>
        <span id={`${id}-hint`} className="text-sm text-muted">
          {intl.formatMessage({ id: 'springBench.hint' })}
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${springBench.width} ${springBench.height}`}
        aria-hidden="true"
        className="anatomy-diagram block w-full"
      >
        {frameArt}
        <path
          ref={coil}
          className="fill-none stroke-accent"
          d={INITIAL_COIL}
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <g data-part="carriage" ref={cart} transform={INITIAL_TRANSFORM}>
          {carriageArt}
        </g>
        <g data-part="anchor" transform={slide(target)}>
          {anchorArt}
        </g>
      </svg>
      <div className="grid gap-1 border-t border-line px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <label htmlFor={`${id}-target`} className="text-sm font-medium text-ink">
            {intl.formatMessage({ id: 'springBench.anchor' })}
          </label>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-muted tabular-nums">
            <span>
              {intl.formatMessage({ id: 'springBench.target' })} {millimetres(target)}
            </span>
            <span>
              {intl.formatMessage({ id: 'springBench.carriage' })}{' '}
              <output
                ref={readout}
                htmlFor={`${id}-target`}
                aria-live="off"
                className="text-accent"
              >
                {millimetres(INITIAL_POSITION)}
              </output>
            </span>
          </div>
        </div>
        <input
          id={`${id}-target`}
          type="range"
          min={0}
          max={springBench.targetTravel}
          value={target}
          onChange={(event) => moveAnchor(event.currentTarget.valueAsNumber)}
          aria-describedby={`${id}-hint`}
          aria-valuetext={millimetres(target)}
          className="h-11 w-full cursor-ew-resize accent-accent focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-accent"
        />
      </div>
    </figure>
  )
}
