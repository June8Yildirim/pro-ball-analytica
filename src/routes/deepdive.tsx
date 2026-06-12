import { StatisticalDeepDive } from '#/components/views/StatisticalDeepDive'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/deepdive')({
  component: RouteComponent,
})

function RouteComponent() {
  return <StatisticalDeepDive />
}
