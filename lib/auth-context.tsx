'use client'

import { auth } from '@/lib/firebase'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

export interface AppUser {
  uid: string
  email: string | null
  isLocal?: boolean
}

interface AuthContextType {
  user: AppUser | null
  loading: boolean
  signUp: (email: string, password: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)
const LOCAL_USER_KEY = 'deepfake-detector-local-user'
const LOCAL_ACCOUNTS_KEY = 'deepfake-detector-local-accounts'

function getLocalAccounts(): Record<string, { password: string; uid: string }> {
  if (typeof window === 'undefined') return {}

  try {
    return JSON.parse(localStorage.getItem(LOCAL_ACCOUNTS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function saveLocalUser(user: AppUser) {
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user))
}

function getLocalUser(): AppUser | null {
  if (typeof window === 'undefined') return null

  try {
    return JSON.parse(localStorage.getItem(LOCAL_USER_KEY) ?? 'null')
  } catch {
    return null
  }
}

function createLocalSession(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const accounts = getLocalAccounts()
  const account = accounts[normalizedEmail] ?? {
    password,
    uid: `local_${crypto.randomUUID()}`,
  }

  accounts[normalizedEmail] = { ...account, password }
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts))

  const localUser = { uid: account.uid, email: normalizedEmail, isLocal: true }
  saveLocalUser(localUser)
  return localUser
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser ?? getLocalUser())
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signUp = async (email: string, password: string) => {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      setUser(credential.user)
      localStorage.removeItem(LOCAL_USER_KEY)
    } catch (error: any) {
      if (error?.code !== 'auth/network-request-failed') {
        throw error
      }

      setUser(createLocalSession(email, password))
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password)
      setUser(credential.user)
      localStorage.removeItem(LOCAL_USER_KEY)
    } catch (error: any) {
      if (error?.code !== 'auth/network-request-failed') {
        throw error
      }

      const normalizedEmail = email.trim().toLowerCase()
      const account = getLocalAccounts()[normalizedEmail]

      if (!account || account.password !== password) {
        throw new Error('No local account found for this email. Create an account first.')
      }

      const localUser = { uid: account.uid, email: normalizedEmail, isLocal: true }
      saveLocalUser(localUser)
      setUser(localUser)
    }
  }

  const logout = async () => {
    localStorage.removeItem(LOCAL_USER_KEY)
    setUser(null)

    if (!user?.isLocal) {
      await signOut(auth)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
