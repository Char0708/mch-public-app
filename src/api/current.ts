import { useSessionStore } from '../stores/session'
import { PublicApiClient } from './client'

export function currentPublicApi(): PublicApiClient {
  const session = useSessionStore()
  return new PublicApiClient({
    getSessionToken: () => session.sessionToken,
    onAuthenticationRequired: () => session.expire(),
  })
}
