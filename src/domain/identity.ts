import type { IdentitySessionResult } from '../api/types'
import { currentPublicApi } from '../api/current'
import { useSessionStore } from '../stores/session'

let pendingSession: Promise<IdentitySessionResult> | null = null

export async function ensurePublicIdentitySession(): Promise<IdentitySessionResult | null> {
  const session = useSessionStore()
  if (session.hasSession) return null

  pendingSession ??= currentPublicApi().establishIdentitySession()
    .then((result) => {
      session.acceptIdentitySession(result)
      return result
    })
    .finally(() => {
      pendingSession = null
    })

  return pendingSession
}
