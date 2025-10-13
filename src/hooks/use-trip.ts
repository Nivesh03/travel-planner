import { TripFormSchema } from '@/components/types/trip-types'
import { prisma } from '@/lib/db'
import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'
import z from 'zod'
import { getUserSession } from './use-user'

export const createTrip = createServerFn({
  method: 'POST',
})
  .inputValidator(TripFormSchema)
  .handler(async ({ data }) => {
    const userSession = await getUserSession()
    if (!userSession) throw new Error('Not authenticated')
    const startDate = new Date(data.startDateStr)
    const endDate = new Date(data.endDateStr)
    await prisma.trip.create({
      data: {
        title: data.title,
        description: data.description,
        imageUrl: data.imageUrl,
        startDate,
        endDate,
        userId: userSession.user.id,
      },
    })
  })

export const getTrips = createServerFn({
  method: 'GET',
})
  .inputValidator(z.object({ userId: z.string() }))
  .handler(async ({ data: { userId } }) => {
    const userSession = await getUserSession()
    if (!userSession || userId !== userSession.user.id)
      throw new Error('unautharized')
    const trips = await prisma.trip.findMany({
      where: { userId },
    })
    return trips
  })
export const getTripById = createServerFn({
  method: 'GET',
})
  .inputValidator(z.object({ id: z.string(), userId: z.string() }))
  .handler(async ({ data: { id, userId } }) => {
    const userSession = await getUserSession()
    if (!userSession || userId !== userSession.user.id)
      throw new Error('unautharized')
    const trip = await prisma.trip.findFirst({
      where: { id, userId },
      include: {
        locations: true,
      },
    })
    return trip
  })

export const tripQueries = {
  all: ['trips'],
  getTripsQuery: (userId: string) =>
    queryOptions({
      queryKey: [...tripQueries.all, userId],
      queryFn: () => getTrips({ data: { userId } }),
    }),
  getTripByIdQuery: ({ id, userId }: { id: string; userId: string }) =>
    queryOptions({
      queryKey: [...tripQueries.all, id, userId],
      queryFn: () => getTripById({ data: { id, userId } }),
    }),
}
