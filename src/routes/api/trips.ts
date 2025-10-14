import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { getCountryFromCoordinates } from '@/hooks/use-location'
import { getUserSession } from '@/hooks/use-user'
import { prisma } from '@/lib/db'

export const Route = createFileRoute('/api/trips')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const userSession = await getUserSession()

          if (!userSession) {
            return new Response('Not authenticated', { status: 401 })
          }
          const locations = await prisma.location.findMany({
            where: {
              trip: {
                userId: userSession.user.id,
              },
            },
            select: {
              locationTitle: true,
              lat: true,
              lng: true,
              trip: {
                select: {
                  title: true,
                },
              },
            },
          })

          const transformedLocations = await Promise.all(
            locations.map(async (loc) => {
              const geocodeResult = await getCountryFromCoordinates({
                data: { lat: loc.lat, lng: loc.lng },
              })

              return {
                name: `${loc.trip.title}`,
                lat: loc.lat,
                lng: loc.lng,
                country: geocodeResult.country,
              }
            }),
          )
          return json(transformedLocations)
        } catch (error) {
          console.error(error)
          return new Response('Internal server error', { status: 500 })
        }
      },
    },
  },
})
