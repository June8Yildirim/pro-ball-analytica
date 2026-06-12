import { TeamWarRoom } from '#/components/views/TeamWarRoom'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return <TeamWarRoom />
}
