import { useQuery } from '@tanstack/react-query'
import { authQueries } from '@/hooks/use-user'

const IsLoggedOut = ({ children }: { children: React.ReactNode }) => {
  const { data: userSession } = useQuery(authQueries.getUserQuery())
  if (userSession) return null
  return <>{children}</>
}

export default IsLoggedOut
