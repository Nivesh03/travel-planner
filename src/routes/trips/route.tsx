import { Outlet, createFileRoute } from '@tanstack/react-router'
import { tripQueries } from '@/hooks/use-trip'

export const Route = createFileRoute('/trips')({
  beforeLoad: async ({ context: { userSession, queryClient } }) => {
    if (!userSession) {
      return { trips: [] }
    }
    const trips = await queryClient.ensureQueryData(
      tripQueries.getTripsQuery(userSession.user.id),
    )
    return { trips }
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
