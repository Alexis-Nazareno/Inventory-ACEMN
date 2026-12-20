import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, firebaseReady } from '../../config/firebase'
import { strings } from '../../i18n/strings'

interface AuthContextValue {
  user: User | null
  loading: boolean
  error: string | null
  signIn: () => Promise<void>
  signOutUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(firebaseReady)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!auth) {
      setLoading(false)
      return
    }
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setLoading(false)
      if (nextUser && db) {
        void setDoc(doc(db, 'users', nextUser.uid), {
          displayName: nextUser.displayName ?? '',
          email: nextUser.email ?? '',
          photoURL: nextUser.photoURL ?? '',
          updatedAt: serverTimestamp(),
        }, { merge: true }).catch((reason: unknown) => {
          setError(reason instanceof Error ? reason.message : strings.profileSaveError)
        })
      }
    })
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    error,
    signIn: async () => {
      if (!auth) throw new Error(strings.firebaseNotConfigured)
      await signInWithPopup(auth, new GoogleAuthProvider())
    },
    signOutUser: async () => {
      if (!auth) throw new Error(strings.firebaseNotConfigured)
      await signOut(auth)
    },
  }), [user, loading, error])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
