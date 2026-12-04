import { cabinet, exploded, format, patch, plot } from '@lucasmarkes/hairline'
import { type HairlineFactory, HairlineFigure } from './hairline-figure'
import type { ProjectFigureId } from './project-figure'

const mounts = {
  'design-library': exploded,
  kalunza: format,
  asm: cabinet,
  'people-lens': plot,
  parley: patch,
} satisfies Record<ProjectFigureId, HairlineFactory>

export default function ProjectHairline({
  project,
  label,
  className,
}: {
  project: ProjectFigureId
  label: string
  className: string
}) {
  return <HairlineFigure mount={mounts[project]} label={label} className={className} />
}
