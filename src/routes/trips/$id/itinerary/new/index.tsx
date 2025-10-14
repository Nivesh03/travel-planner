import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { addLocation } from '@/hooks/use-location'
import { useQueryClient } from '@tanstack/react-query'

export const Route = createFileRoute('/trips/$id/itinerary/new/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()
  const [isPending, startTransation] = useTransition()
  const router = useRouter()
  const queryClient = useQueryClient()
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white p-8 shadow-lg rounded-lg">
          <h1 className="text-3xl font-bold text-center mb-6">
            {' '}
            Add New Location
          </h1>
          <form
            className="space-y-6"
            action={async (formData: FormData) => {
              startTransation(async () => {
                const address = formData.get('address')?.toString()
                if (!address) throw new Error('Address is required')
                await addLocation({ data: { address, id } })
              })
              await router.invalidate()
              await queryClient.invalidateQueries({ queryKey: ['trips'] })
              router.navigate({ to: '/trips/$id', params: { id } })
            }}
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {' '}
                Address
              </label>
              <input
                name="address"
                type="text"
                required
                className="w-full border border-gray-300 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <Button type="submit" className="w-full">
              {isPending ? 'Adding...' : 'Add Location'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
