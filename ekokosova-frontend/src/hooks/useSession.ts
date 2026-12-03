import { useSyncExternalStore } from 'react'
import { getSessionUser, subscribeSession } from '../services/api'

export function useSession() {
  return useSyncExternalStore(subscribeSession, getSessionUser)
}
