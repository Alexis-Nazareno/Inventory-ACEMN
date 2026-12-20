import type { Timestamp } from 'firebase/firestore'

export type WorkspaceType = 'home' | 'school' | 'office' | 'business'
export type WorkspaceRole = 'owner' | 'editor' | 'viewer'
export type MovementType = 'in' | 'out' | 'adjust'
export type PageKey = 'dashboard' | 'inventory' | 'expenses' | 'budgets' | 'activity'

export interface Workspace {
  id: string
  name: string
  type: WorkspaceType
  ownerId: string
  members: Record<string, WorkspaceRole>
  deleting?: boolean
  createdAt?: Timestamp
}

export interface InventoryItem {
  id: string
  name: string
  category: string
  location: string
  quantity: number
  unit: string
  unitPrice: number
  minStock: number
  expiryDate?: string
  notes?: string
  createdAt?: Timestamp
  updatedAt?: Timestamp
}

export interface StockMovement {
  id: string
  itemId: string
  itemName: string
  type: MovementType
  qty: number
  unitPrice: number
  note: string
  by: string
  at?: Timestamp
}

export interface ActivityEntry {
  id: string
  action: string
  target: string
  by: string
  at?: Timestamp
}

export interface Budget {
  id: string
  monthlyLimit: number
}
