import { useMemo, useState } from 'react'
import { AuthContext } from './contextStore'

const SESSION_KEY = 'swiftparcel.session'

function readSession() {
  try {
    const savedSession = window.localStorage.getItem(SESSION_KEY)
    if (!savedSession) return null

    const session = JSON.parse(savedSession)
    return session?.token && session?.customer ? session : null
  } catch {
    window.localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const value = useMemo(
    () => ({
      customer: session?.customer ?? null,
      isAuthenticated: Boolean(session?.token),
      signIn: ({ token, customer }) => {
        const nextSession = { token, customer }
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
        setSession(nextSession)
      },
      signOut: () => {
        window.localStorage.removeItem(SESSION_KEY)
        setSession(null)
      },
    }),
    [session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
