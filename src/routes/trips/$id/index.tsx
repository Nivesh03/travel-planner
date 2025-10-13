import { Link, createFileRoute } from '@tanstack/react-router'
import { Calendar, MapPin, Plus } from 'lucide-react'
import { useState } from 'react'
import { tripQueries } from '@/hooks/use-trip'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Map from '@/components/map'
import SortableItinerary from '@/components/sortable-itinerary'

export const Route = createFileRoute('/trips/$id/')({
  beforeLoad: async ({
    context: { queryClient, userSession },
    params: { id },
  }) => {
    const trip = await queryClient.ensureQueryData(
      tripQueries.getTripByIdQuery({ id, userId: userSession?.user.id || '' }),
    )
    return { trip }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { userSession, trip } = Route.useRouteContext()
  const [activeTab, setActiveTab] = useState('overview')
  const user = userSession?.user
  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-700 text-xl">
        {' '}
        Please Sign In.
      </div>
    )
  }
  if (!trip) {
    return <div> Trip not found.</div>
  }
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {' '}
      {trip.imageUrl && (
        <div className="w-full h-72 md:h-96 overflow-hidden rounded-xl shadow-lg relative">
          {' '}
          <img
            src={trip.imageUrl}
            alt={trip.title}
            className="object-cover absolute inset-0 w-full h-full"
          />
        </div>
      )}
      <div className="bg-white p-6 shadow rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900">
            {' '}
            {trip.title}
          </h1>

          <div className="flex items-center text-gray-500 mt-2">
            <Calendar className="h-5 w-5 mr-2" />
            <span className="text-lg">
              {trip.startDate.toLocaleDateString()} -{' '}
              {trip.endDate.toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="mt-4 md:mt-0">
          <Link to={`/trips/$id/itinerary/new`} params={{ id: trip.id }}>
            <Button>
              {' '}
              <Plus className="mr-2 h-5 w-5" /> Add Location
            </Button>
          </Link>
        </div>
      </div>
      <div className="bg-white p-6 shadow rounded-lg">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="overview" className="text-lg">
              Overview
            </TabsTrigger>
            <TabsTrigger value="itinerary" className="text-lg">
              Itinerary
            </TabsTrigger>
            <TabsTrigger value="map" className="text-lg">
              Map
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-2xl font-semibold mb-4"> Trip Summary</h2>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <Calendar className="h-6 w-6 mr-3 text-gray-500" />
                    <div>
                      <p className="font-medium text-gray-700"> Dates</p>
                      <p className="text-sm text-gray-500">
                        {trip.startDate.toLocaleDateString()} -{' '}
                        {trip.endDate.toLocaleDateString()}
                        <br />
                        {`${Math.round(
                          (trip.endDate.getTime() - trip.startDate.getTime()) /
                            (1000 * 60 * 60 * 24),
                        )} days(s)`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <MapPin className="h-6 w-6 mr-3 text-gray-500" />
                    <div>
                      <p> Destinations</p>
                      <p>
                        {' '}
                        {trip.locations.length}{' '}
                        {trip.locations.length === 1 ? 'location' : 'locations'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="h-72 w-full rounded-lg overflow-hidden shadow">
                <Map itineraries={trip.locations} />
              </div>
              {trip.locations.length === 0 && (
                <div className="text-center p-4">
                  <p>Add locations to see them on the map.</p>
                  <Link to="/trips/$id/itinerary/new" params={{ id: trip.id }}>
                    <Button>
                      {' '}
                      <Plus className="mr-2 h-5 w-5" /> Add Location
                    </Button>
                  </Link>
                </div>
              )}
              <div>
                <p className="text-gray-600 leading-relaxed">
                  {trip.description}
                </p>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="itinerary" className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold"> Full Itinerary</h2>
            </div>

            {trip.locations.length === 0 ? (
              <div className="text-center p-4">
                <p>Add locations to see them on the itinerary.</p>
                <Link to="/trips/$id/itinerary/new" params={{ id: trip.id }}>
                  <Button>
                    {' '}
                    <Plus className="mr-2 h-5 w-5" /> Add Location
                  </Button>
                </Link>
              </div>
            ) : (
              <SortableItinerary locations={trip.locations} />
            )}
          </TabsContent>

          <TabsContent value="map" className="space-y-6">
            <div className="h-72 rounded-lg overflow-hidden shadow">
              <Map itineraries={trip.locations} />
            </div>
            {trip.locations.length === 0 && (
              <div className="text-center p-4">
                <p>Add locations to see them on the map.</p>
                <Link to="/trips/$id/itinerary/new" params={{ id: trip.id }}>
                  <Button>
                    {' '}
                    <Plus className="mr-2 h-5 w-5" /> Add Location
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      <div className="text-center">
        <Link to="/trips">
          <Button> Back to Trips</Button>
        </Link>
      </div>
    </div>
  )
}
