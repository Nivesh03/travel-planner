import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth'

export const getUserSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const request = getRequest()

    if (!request.headers) {
      return null
    }

    const userSession = await auth.api.getSession({
      headers: request.headers,
    })

    if (!userSession) return null
    const { user, session } = userSession
    return { user, session }
  },
)

export const authQueries = {
  all: ['auth'],
  getUserQuery: () =>
    queryOptions({
      queryKey: [...authQueries.all, 'user'],
      queryFn: () => getUserSession(),
      staleTime: Infinity,
    }),
}
