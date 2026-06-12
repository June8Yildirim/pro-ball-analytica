import { PlayerStatsDNA } from '#/components/views/PlayerStatsDNA'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/stats')({
  component: RouteComponent,
})

function RouteComponent() {
  return <PlayerStatsDNA />
}
