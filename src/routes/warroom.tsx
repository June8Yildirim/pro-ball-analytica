import { createFileRoute } from '@tanstack/react-router'
import { TeamWarRoom } from '#/components/views/TeamWarRoom'

export const Route = createFileRoute('/warroom')({
  component: TeamWarRoom,
})
