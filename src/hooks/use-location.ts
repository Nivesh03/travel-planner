import { createServerFn } from '@tanstack/react-start'
import z from 'zod'
import { getUserSession } from './use-user'
import { prisma } from '@/lib/db'
import { env } from 'cloudflare:workers'

export const addLocation = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      id: z.string(),
      address: z.string(),
    }),
  )
  .handler(async ({ data: { address, id } }) => {
    const userSession = getUserSession()
    if (!userSession) throw new Error('Unautharized')
    if (!address) throw new Error('address is a required field')
    const { lat, lng } = await geocodeAddress({ data: { address } })
    const count = await prisma.location.count({
      where: { tripId: id },
    })
    await prisma.location.create({
      data: {
        locationTitle: address,
        lat,
        lng,
        tripId: id,
        order: count,
      },
    })
  })

const geocodeAddress = createServerFn()
  .inputValidator(z.object({ address: z.string() }))
  .handler(async ({ data: { address } }) => {
    const apiKey = env.OPENWEATHERMAP_API_KEY
    const response = await fetch(
      `http://api.openweathermap.org/geo/1.0/direct?q=${address}&limit=1&appid=${apiKey}`,
    )
    const data = await response.json()
    const lat = data[0].lat
    const lng = data[0].lon
    return { lat, lng }
  })

export const reorderItinerary = createServerFn({
  method: 'POST',
})
  .inputValidator(
    z.object({
      newOrder: z.array(z.string()),
    }),
  )
  .handler(async ({ data: { newOrder } }) => {
    const userSession = getUserSession()
    if (!userSession) throw new Error('Unautharized')

    await prisma.$transaction(
      newOrder.map((locationId: string, key: number) =>
        prisma.location.update({
          where: { id: locationId },
          data: { order: key },
        }),
      ),
    )
  })
export const getCountryFromCoordinates = createServerFn()
  .inputValidator(
    z.object({
      lng: z.number(),
      lat: z.number(),
    }),
  )
  .handler(async ({ data: { lat, lng } }) => {
    const apiKey = env.OPENWEATHERMAP_API_KEY
    const response = await fetch(
      `http://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lng}&limit=1&appid=${apiKey}`,
    )

    const data = await response.json()
    const result = data[0]

    return {
      country: result.country || 'Unknown',
    }
  })
