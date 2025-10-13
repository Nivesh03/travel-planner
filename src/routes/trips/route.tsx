import { tripQueries } from '@/hooks/use-trip'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/trips')({
  beforeLoad: async ({ context: { userSession, queryClient } }) => {
    const trips = await queryClient.ensureQueryData(
      tripQueries.getTripsQuery(userSession?.user.id || ''),
    )
    return { trips }
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
