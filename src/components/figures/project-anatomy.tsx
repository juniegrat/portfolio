import type { ReactElement } from 'react'

export function ProjectAnatomy({
  base,
  parts,
  selected,
}: {
  base: ReactElement
  parts: ReactElement[]
  selected: number
}) {
  return (
    <svg viewBox="20 23 520 199" aria-hidden="true" className="anatomy-diagram block w-full">
      {base}
      {parts.map((part, index) => (
        <g
          key={part.key}
          data-active={index === selected}
          className="motion-safe:transition-transform motion-safe:duration-200 data-[active=false]:[--accent:var(--ink-faint)] motion-safe:data-[active=true]:-translate-y-1"
        >
          {part}
        </g>
      ))}
    </svg>
  )
}
