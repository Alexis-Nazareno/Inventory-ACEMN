import {
  collection,
  deleteField,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../../config/firebase'
import type { InventoryItem, MovementType, Workspace } from '../../types'
import { strings } from '../../i18n/strings'

interface ItemInput {
  name: string
  category: string
  location: string
  quantity: number
  unit: string
  unitPrice: number
  minStock: number
  expiryDate?: string
  notes?: string
}

function requireDb() {
  if (!db) throw new Error(strings.firebaseNotConfigured)
  return db
}

export async function renameWorkspace(workspaceId: string, name: string) {
  const trimmedName = name.trim()
  if (!trimmedName) throw new Error(strings.workspaceNameRequired)
  if (trimmedName.length > 60) throw new Error(strings.workspaceNameTooLong)

  await updateDoc(doc(requireDb(), `workspaces/${workspaceId}`), { name: trimmedName })
}

export async function deleteWorkspace(workspaceId: string) {
  const database = requireDb()
  const workspaceRef = doc(database, `workspaces/${workspaceId}`)
  await updateDoc(workspaceRef, { deleting: true })

  for (const subcollection of ['items', 'movements', 'activity', 'budgets']) {
    const records = collection(database, `workspaces/${workspaceId}/${subcollection}`)
    while (true) {
      const snapshot = await getDocs(query(records, limit(400)))
      if (snapshot.empty) break

      const batch = writeBatch(database)
      snapshot.docs.forEach((entry) => batch.delete(entry.ref))
      await batch.commit()
    }
  }

  await deleteDoc(workspaceRef)
}

export async function deleteAccountWorkspaceData(uid: string, workspaces: Workspace[]) {
  const database = requireDb()

  for (const workspace of workspaces) {
    if (workspace.members[uid] === 'owner') {
      await deleteWorkspace(workspace.id)
    } else {
      await updateDoc(doc(database, `workspaces/${workspace.id}`), {
        [`members.${uid}`]: deleteField(),
      })
    }
  }
}

function addActivity(
  batch: ReturnType<typeof writeBatch>,
  workspaceId: string,
  by: string,
  action: string,
  target: string,
) {
  const database = requireDb()
  const activityRef = doc(collection(database, `workspaces/${workspaceId}/activity`))
  batch.set(activityRef, { action, target, by, at: serverTimestamp() })
}

export async function createItem(workspaceId: string, by: string, input: ItemInput) {
  const database = requireDb()
  const batch = writeBatch(database)
  const itemRef = doc(collection(database, `workspaces/${workspaceId}/items`))
  batch.set(itemRef, { ...input, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  addActivity(batch, workspaceId, by, strings.activityActionKeys.itemAdded, input.name)
  await batch.commit()
}

export async function updateItem(workspaceId: string, by: string, item: InventoryItem, input: ItemInput) {
  const database = requireDb()
  const batch = writeBatch(database)
  batch.update(doc(database, `workspaces/${workspaceId}/items/${item.id}`), {
    ...input,
    updatedAt: serverTimestamp(),
  })
  addActivity(batch, workspaceId, by, strings.activityActionKeys.itemUpdated, input.name)
  await batch.commit()
}

export async function removeItem(workspaceId: string, by: string, item: InventoryItem) {
  const database = requireDb()
  const batch = writeBatch(database)
  batch.delete(doc(database, `workspaces/${workspaceId}/items/${item.id}`))
  addActivity(batch, workspaceId, by, strings.activityActionKeys.itemRemoved, item.name)
  await batch.commit()
}

export async function recordMovement(
  workspaceId: string,
  by: string,
  item: InventoryItem,
  type: MovementType,
  qty: number,
  unitPrice: number,
  note: string,
) {
  const database = requireDb()
  if (!Number.isFinite(qty) || (type === 'adjust' ? qty < 0 : qty <= 0)) {
    throw new Error(type === 'adjust' ? strings.validQuantity : strings.amountAboveZero)
  }
  const itemRef = doc(database, `workspaces/${workspaceId}/items/${item.id}`)
  const movementRef = doc(collection(database, `workspaces/${workspaceId}/movements`))
  const activityRef = doc(collection(database, `workspaces/${workspaceId}/activity`))

  await runTransaction(database, async (transaction) => {
    const current = await transaction.get(itemRef)
    if (!current.exists()) throw new Error(strings.itemMissing)
    const currentQuantity = Number(current.data().quantity)
    const nextQuantity = type === 'in'
      ? currentQuantity + qty
      : type === 'out'
        ? currentQuantity - qty
        : qty
    if (nextQuantity < 0) throw new Error(strings.insufficientStock)

    transaction.update(itemRef, { quantity: nextQuantity, updatedAt: serverTimestamp() })
    transaction.set(movementRef, {
      itemId: item.id,
      itemName: item.name,
      type,
      qty,
      unitPrice: type === 'in' ? unitPrice : item.unitPrice,
      note: note.trim(),
      by,
      at: serverTimestamp(),
    })
    transaction.set(activityRef, {
      action: type === 'in' ? strings.activityActionKeys.stockAdded : type === 'out' ? strings.activityActionKeys.stockUsed : strings.activityActionKeys.stockAdjusted,
      target: item.name,
      by,
      at: serverTimestamp(),
    })
  })
}

function validateBudgetLimit(monthlyLimit: number) {
  if (!Number.isFinite(monthlyLimit) || monthlyLimit < 0) throw new Error(strings.validBudget)
}

export async function saveBudget(workspaceId: string, by: string, category: string, monthlyLimit: number) {
  const database = requireDb()
  validateBudgetLimit(monthlyLimit)
  const batch = writeBatch(database)
  batch.set(doc(database, `workspaces/${workspaceId}/budgets/${category}`), { monthlyLimit })
  addActivity(batch, workspaceId, by, strings.activityActionKeys.budgetSet, category)
  await batch.commit()
}

export async function updateBudget(
  workspaceId: string,
  by: string,
  previousCategory: string,
  category: string,
  monthlyLimit: number,
) {
  const database = requireDb()
  validateBudgetLimit(monthlyLimit)
  const batch = writeBatch(database)
  const previousRef = doc(database, `workspaces/${workspaceId}/budgets/${previousCategory}`)
  const updatedRef = doc(database, `workspaces/${workspaceId}/budgets/${category}`)
  if (previousCategory !== category) batch.delete(previousRef)
  batch.set(updatedRef, { monthlyLimit })
  addActivity(batch, workspaceId, by, strings.activityActionKeys.budgetUpdated, category)
  await batch.commit()
}

export async function removeBudget(workspaceId: string, by: string, category: string) {
  const database = requireDb()
  const batch = writeBatch(database)
  batch.delete(doc(database, `workspaces/${workspaceId}/budgets/${category}`))
  addActivity(batch, workspaceId, by, strings.activityActionKeys.budgetDeleted, category)
  await batch.commit()
}

