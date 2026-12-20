import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownToLine, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button, EmptyState, ErrorState, Modal, PageHeading, Select } from '../../components/ui'
import { categoriesForWorkspace, strings } from '../../i18n/strings'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspace } from '../workspaces/WorkspaceContext'
import { useWorkspaceData } from '../data/useWorkspaceData'
import { createItem, recordMovement, removeItem, updateItem } from '../data/workspaceService'
import { formatPeso } from '../../lib/format'
import type { InventoryItem, MovementType } from '../../types'
import { ItemDialog, MovementDialog } from './ItemDialogs'

export function InventoryPage() {
  const { user } = useAuth()
  const { selected, role } = useWorkspace()
  const { items, error } = useWorkspaceData()
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const [category, setCategory] = useState<string>('')
  const [editing, setEditing] = useState<InventoryItem | null | undefined>(undefined)
  const [moving, setMoving] = useState<InventoryItem | null>(null)
  const [rowMenu, setRowMenu] = useState<{ item: InventoryItem; anchor: HTMLButtonElement } | null>(null)
  const [rowMenuPosition, setRowMenuPosition] = useState({ top: 0, left: 0, width: 190 })
  const rowMenuRef = useRef<HTMLDivElement>(null)
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null)
  const [actionError, setActionError] = useState('')
  const canWrite = role === 'owner' || role === 'editor'
  const categories = categoriesForWorkspace(selected?.type)

  useEffect(() => {
    if (searchParams.get('new') === '1' && canWrite) {
      setEditing(null)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams, canWrite])

  useEffect(() => setCategory(''), [selected?.type])

  useLayoutEffect(() => {
    if (!rowMenu) return
    const activeMenu = rowMenu

    function updatePosition() {
      if (!activeMenu.anchor.isConnected) {
        setRowMenu(null)
        return
      }

      const rect = activeMenu.anchor.getBoundingClientRect()
      const width = Math.min(190, window.innerWidth - 16)
      const height = rowMenuRef.current?.offsetHeight ?? (canWrite ? 150 : 44)
      let top = rect.bottom + 6
      if (top + height > window.innerHeight - 8) top = rect.top - height - 6
      top = Math.max(8, Math.min(top, Math.max(8, window.innerHeight - height - 8)))
      const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))
      setRowMenuPosition({ top, left, width })
    }

    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target as Node
      if (!rowMenuRef.current?.contains(target) && !activeMenu.anchor.contains(target)) setRowMenu(null)
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setRowMenu(null)
      activeMenu.anchor.focus()
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [rowMenu, canWrite])

  const visibleItems = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return items.filter((item) => {
      const matchesSearch = !term || `${item.name} ${item.category} ${item.location}`.toLocaleLowerCase().includes(term)
      const matchesCategory = !category || item.category === category
      return matchesSearch && matchesCategory
    }).sort((a, b) => a.name.localeCompare(b.name))
  }, [items, search, category])

  async function saveItem(value: Parameters<typeof createItem>[2]) {
    if (!selected || !user) return
    setActionError('')
    if (editing) await updateItem(selected.id, user.uid, editing, value)
    else await createItem(selected.id, user.uid, value)
  }

  async function saveMovement(type: MovementType, amount: number, price: number, note: string) {
    if (!selected || !user || !moving) return
    setActionError('')
    await recordMovement(selected.id, user.uid, moving, type, amount, price, note)
  }

  async function deleteItem() {
    if (!selected || !user || !deleteTarget) return
    setActionError('')
    try {
      await removeItem(selected.id, user.uid, deleteTarget)
      setDeleteTarget(null)
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : strings.loadError)
    }
  }

  return (
    <>
      <PageHeading eyebrow={selected?.name} title={strings.inventoryTitle} detail={strings.inventoryDetail}
        action={canWrite && <Button onClick={() => setEditing(null)}><Plus size={17} />{strings.addItem}</Button>} />
      {actionError && <ErrorState message={actionError} />}
      {error && <ErrorState message={error} />}
      <div className="inventory-toolbar">
        <Select className="category-select" aria-label={strings.category} value={category} onValueChange={setCategory} placeholder={strings.allCategories} options={categories.map((entry) => ({ value: entry, label: entry }))} />
        <span className="result-count">{visibleItems.length} {visibleItems.length === 1 ? strings.itemCount : strings.itemsCount}</span>
      </div>
      {items.length === 0 ? (
        <EmptyState title={strings.noItems} detail={strings.noItemsDetail} action={canWrite && <Button onClick={() => setEditing(null)}><Plus size={16} />{strings.addFirstItem}</Button>} />
      ) : visibleItems.length === 0 ? (
        <EmptyState title={strings.noResults} detail={strings.noResultsDetail} />
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead><tr><th>{strings.item}</th><th>{strings.category}</th><th>{strings.location}</th><th>{strings.quantity}</th><th>{strings.unitPriceLabel}</th><th>{strings.itemStatus}</th><th><span className="sr-only">{strings.actions}</span></th></tr></thead>
            <tbody>{visibleItems.map((item) => {
              const isLow = item.quantity <= item.minStock
              return (
                <tr key={item.id}>
                  <td><div className="item-cell"><span className={`item-avatar item-tone-${categories.findIndex((entry) => entry === item.category) % 5}`}>{item.name.trim().slice(0, 1).toUpperCase()}</span><span><strong>{item.name}</strong><small>{item.notes || item.unit}</small></span></div></td>
                  <td><span className="category-tag">{item.category}</span></td>
                  <td className="muted-cell">{item.location || '—'}</td>
                  <td><strong className={isLow ? 'quantity-low' : ''}>{item.quantity}</strong> <span className="muted-cell">{item.unit}</span></td>
                  <td>{formatPeso(item.unitPrice)}</td>
                  <td><span className={`status-pill ${isLow ? 'status-low' : 'status-good'}`}><span />{isLow ? strings.lowStockStatus : strings.inStockStatus}</span></td>
                  <td className="actions-cell">
                    <Button type="button" variant="unstyled" size="icon" className="icon-button row-menu-button" title={strings.actions} aria-haspopup="menu" aria-expanded={rowMenu?.item.id === item.id} onClick={(event) => {
                      const anchor = event.currentTarget
                      setRowMenu((current) => current?.item.id === item.id ? null : { item, anchor })
                    }}><MoreHorizontal size={18} /></Button>
                  </td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      )}
      {rowMenu && createPortal(
        <div ref={rowMenuRef} className="row-menu row-menu-portal" role="menu" style={{ position: 'fixed', top: rowMenuPosition.top, left: rowMenuPosition.left, width: rowMenuPosition.width }}>
          {canWrite && <Button type="button" variant="unstyled" role="menuitem" onClick={() => { setMoving(rowMenu.item); setRowMenu(null) }}><ArrowDownToLine size={15} />{strings.movement}</Button>}
          {canWrite && <Button type="button" variant="unstyled" role="menuitem" onClick={() => { setEditing(rowMenu.item); setRowMenu(null) }}><Pencil size={15} />{strings.editDetails}</Button>}
          {canWrite && <Button type="button" variant="unstyled" className="danger-menu" role="menuitem" onClick={() => { setDeleteTarget(rowMenu.item); setRowMenu(null) }}><Trash2 size={15} />{strings.removeItem}</Button>}
          {!canWrite && <span className="menu-readonly">{strings.viewOnly}</span>}
        </div>,
        document.body,
      )}
      {editing !== undefined && <ItemDialog item={editing ?? undefined} categories={categories} onClose={() => setEditing(undefined)} onSave={saveItem} />}
      {moving && <MovementDialog item={moving} onClose={() => setMoving(null)} onSave={saveMovement} />}
      {deleteTarget && <Modal title={strings.deleteItemTitle} onClose={() => setDeleteTarget(null)}>
        <p className="dialog-copy">{strings.deleteItemPrompt.replace('{item}', deleteTarget.name)}</p>
        <div className="form-actions"><Button variant="secondary" onClick={() => setDeleteTarget(null)}>{strings.cancel}</Button><Button variant="danger" onClick={() => void deleteItem()}>{strings.deleteItemConfirm}</Button></div>
      </Modal>}
    </>
  )
}
