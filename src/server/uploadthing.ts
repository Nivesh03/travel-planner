import { UploadThingError, createUploadthing } from 'uploadthing/server'
import type { FileRouter } from 'uploadthing/server'
import { getUserSession } from '@/hooks/use-user'

const f = createUploadthing()

export const uploadRouter = {
  imageUploader: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      const userSession = await getUserSession(req)
      if (!userSession) throw new UploadThingError('Unauthorized')

      return { userId: userSession.user.id }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Upload complete for userId:', metadata.userId)
      console.log('file url', file.ufsUrl)

      return { uploadedBy: metadata.userId }
    }),
} satisfies FileRouter

export type UploadRouter = typeof uploadRouter
