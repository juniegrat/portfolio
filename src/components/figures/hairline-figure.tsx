import type { Figure, HairlineOptions } from '@lucasmarkes/hairline'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

export type HairlineFactory = (host: HTMLElement, options?: HairlineOptions) => Figure

export function HairlineFigure({
  mount,
  label,
  className,
}: {
  mount: HairlineFactory
  label: string
  className?: string
}) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!host.current) return
    const figure = mount(host.current, { label, intensity: 0.75 })
    return () => figure.destroy()
  }, [mount, label])

  return <div ref={host} className={cn('portfolio-hairline aspect-[5/4]', className)} />
}
