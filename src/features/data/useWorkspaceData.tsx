import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '../../config/firebase'
import type { ActivityEntry, Budget, InventoryItem, StockMovement } from '../../types'

type WorkspaceData = {
  items: InventoryItem[]
  movements: StockMovement[]
  activity: ActivityEntry[]
  budgets: Budget[]
  loading: boolean
  error: string | null
}

const WorkspaceDataContext = createContext<WorkspaceData | null>(null)

export function WorkspaceDataProvider({ workspaceId, children }: { workspaceId: string; children: ReactNode }) {
  const data = useWorkspaceDataState(workspaceId)
  return <WorkspaceDataContext.Provider value={data}>{children}</WorkspaceDataContext.Provider>
}

function useWorkspaceDataState(workspaceId: string) {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [activity, setActivity] = useState<ActivityEntry[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!db || !workspaceId) {
      setItems([])
      setMovements([])
      setActivity([])
      setBudgets([])
      setError(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    let loaded = 0
    const markLoaded = () => {
      loaded += 1
      if (loaded === 4) setLoading(false)
    }
    const reportError = (reason: Error) => {
      setError(reason.message)
      setLoading(false)
    }
    const root = `workspaces/${workspaceId}`
    const unsubscribers = [
      onSnapshot(collection(db, `${root}/items`), (snapshot) => {
        setItems(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }) as InventoryItem))
        markLoaded()
      }, reportError),
      onSnapshot(query(collection(db, `${root}/movements`), orderBy('at', 'desc')), (snapshot) => {
        setMovements(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }) as StockMovement))
        markLoaded()
      }, reportError),
      onSnapshot(query(collection(db, `${root}/activity`), orderBy('at', 'desc')), (snapshot) => {
        setActivity(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }) as ActivityEntry))
        markLoaded()
      }, reportError),
      onSnapshot(collection(db, `${root}/budgets`), (snapshot) => {
        setBudgets(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }) as Budget))
        markLoaded()
      }, reportError),
    ]

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [workspaceId])

  return { items, movements, activity, budgets, loading, error }
}

export function useWorkspaceData() {
  const value = useContext(WorkspaceDataContext)
  if (!value) throw new Error('useWorkspaceData must be used inside WorkspaceDataProvider')
  return value
}
