import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore'
import { db } from '../../config/firebase'
import { useAuth } from '../auth/AuthProvider'
import type { Workspace, WorkspaceType } from '../../types'
import { strings } from '../../i18n/strings'
import { deleteWorkspace as deleteWorkspaceData, renameWorkspace as renameWorkspaceData } from '../data/workspaceService'

interface WorkspaceContextValue {
  workspaces: Workspace[]
  selected: Workspace | null
  role: Workspace['members'][string] | null
  loading: boolean
  error: string | null
  selectWorkspace: (id: string) => void
  createWorkspace: (name: string, type: WorkspaceType) => Promise<void>
  renameWorkspace: (id: string, name: string) => Promise<void>
  deleteWorkspace: (id: string) => Promise<void>
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [workspaces, setWorkspaces] = useState<Workspace[]>([])
  const [selectedId, setSelectedId] = useState(() => localStorage.getItem('stockly-workspace') ?? '')
  const [loading, setLoading] = useState(Boolean(db))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!db || !user) {
      setWorkspaces([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    const workspaceQuery = query(
      collection(db, 'workspaces'),
      where(`members.${user.uid}`, 'in', ['owner', 'editor', 'viewer']),
    )
    return onSnapshot(workspaceQuery, (snapshot) => {
      const next = snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }) as Workspace)
      setWorkspaces(next)
      setSelectedId((current) => {
        const nextId = next.some((workspace) => workspace.id === current) ? current : (next[0]?.id ?? '')
        if (nextId) localStorage.setItem('stockly-workspace', nextId)
        else localStorage.removeItem('stockly-workspace')
        return nextId
      })
      setLoading(false)
    }, (reason) => {
      setError(reason.message)
      setLoading(false)
    })
  }, [user])

  const selected = workspaces.find((workspace) => workspace.id === selectedId) ?? null
  const value = useMemo<WorkspaceContextValue>(() => ({
    workspaces,
    selected,
    role: user && selected ? selected.members[user.uid] ?? null : null,
    loading,
    error,
    selectWorkspace: (id) => {
      localStorage.setItem('stockly-workspace', id)
      setSelectedId(id)
    },
    createWorkspace: async (name, type) => {
      if (!db || !user) throw new Error(strings.signInToCreateWorkspace)
      if (!name.trim()) throw new Error(strings.workspaceNameRequired)
      const created = await addDoc(collection(db, 'workspaces'), {
        name: name.trim(),
        type,
        ownerId: user.uid,
        members: { [user.uid]: 'owner' },
        createdAt: serverTimestamp(),
      })
      localStorage.setItem('stockly-workspace', created.id)
      setSelectedId(created.id)
    },
    renameWorkspace: async (id, name) => {
      if (!user || workspaces.find((workspace) => workspace.id === id)?.members[user.uid] !== 'owner') {
        throw new Error(strings.workspaceOwnerRequired)
      }
      if (workspaces.find((workspace) => workspace.id === id)?.deleting) {
        throw new Error(strings.workspaceDeletionInProgress)
      }
      await renameWorkspaceData(id, name)
    },
    deleteWorkspace: async (id) => {
      if (!user || workspaces.find((workspace) => workspace.id === id)?.members[user.uid] !== 'owner') {
        throw new Error(strings.workspaceOwnerRequired)
      }
      await deleteWorkspaceData(id)
    },
  }), [workspaces, selected, user, loading, error])

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext)
  if (!value) throw new Error('useWorkspace must be used inside WorkspaceProvider')
  return value
}
