import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { createTrip } from '@/hooks/use-trip'
import { UploadButton } from '@/lib/uploadthing'
import { useQueryClient } from '@tanstack/react-query'

export const Route = createFileRoute('/trips/new/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [isPending, startTransition] = useTransition()
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const router = useRouter()
  const queryClient = useQueryClient()
  return (
    <div className="max-w-lg mx-auto mt-10">
      <Card>
        <CardHeader> New Trip</CardHeader>
        <CardContent>
          <form
            className="space-y-6"
            action={async (formData: FormData) => {
              const title = formData.get('title')?.toString()
              const description = formData.get('description')?.toString()
              const startDateStr = formData.get('startDate')?.toString()
              const endDateStr = formData.get('endDate')?.toString()

              if (!title || !description || !startDateStr || !endDateStr) {
                throw new Error('All fields are required.')
              }

              startTransition(() => {
                createTrip({
                  data: {
                    title,
                    description,
                    startDateStr,
                    endDateStr,
                    imageUrl,
                  },
                })
              })
              
              await router.invalidate()
              await queryClient.invalidateQueries({queryKey: ["trips"]})
              router.navigate({ to: '/trips' })
            }}
          >
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Title
              </label>
              <input
                id="title"
                type="text"
                name="title"
                placeholder="Japan trip..."
                className={cn(
                  'w-full border border-gray-300 px-3 py-2',
                  'rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500',
                )}
                required
              />
            </div>
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                placeholder="Trip description..."
                className={cn(
                  'w-full border border-gray-300 px-3 py-2',
                  'rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500',
                )}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="startDate"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Start Date
                </label>
                <input
                  id="startDate"
                  type="date"
                  name="startDate"
                  className={cn(
                    'w-full border border-gray-300 px-3 py-2',
                    'rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500',
                  )}
                />
              </div>
              <div>
                <label
                  htmlFor="endDate"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  {' '}
                  End Date
                </label>
                <input
                  id="endDate"
                  type="date"
                  name="endDate"
                  className={cn(
                    'w-full border border-gray-300 px-3 py-2',
                    'rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500',
                  )}
                />
              </div>
            </div>
            <div>
              <div className="block text-sm font-medium text-gray-700 mb-1">
                {' '}
                Trip Image
              </div>

              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Trip Preview"
                  className="w-full mb-4 rounded-md max-h-48 object-cover"
                  width={300}
                  height={100}
                />
              )}
              <UploadButton
                endpoint="imageUploader"
                onClientUploadComplete={(res) => {
                  if (res && res[0].ufsUrl) {
                    setImageUrl(res[0].ufsUrl)
                  }
                }}
                onUploadError={(error: Error) => {
                  console.error('Upload error: ', error)
                }}
                className="bg-gray-500 rounded-lg"
              />
            </div>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending ? 'Creating...' : 'Create Trip'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
