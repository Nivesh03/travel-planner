import z from 'zod'

export const TripFormSchema = z.object({
  title: z.string(),
  description: z.string(),
  imageUrl: z.string().nullable(),
  startDateStr: z.string(),
  endDateStr: z.string(),
})
