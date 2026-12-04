import { lazy, Suspense } from 'react'

const SpringBenchDemo = lazy(() => import('./spring-bench-demo'))

export function SpringBench() {
  return (
    <Suspense fallback={<div className="my-8 h-[350px] sm:h-[414px]" aria-hidden="true" />}>
      <SpringBenchDemo />
    </Suspense>
  )
}
