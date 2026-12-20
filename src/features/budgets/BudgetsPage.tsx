import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { isSameMonth } from 'date-fns'
import { ArrowUpRight, BookOpen, CircleDollarSign, House, Laptop, Package, Pencil, PlugZap, Plus, ShoppingCart, Sparkles, Tag, Trash2, Wrench, Zap } from 'lucide-react'
import { Button, EmptyState, ErrorState, Field, Input, Modal, PageHeading, Select } from '../../components/ui'
import { categoriesForWorkspace, strings } from '../../i18n/strings'
import { formatPeso } from '../../lib/format'
import { useAuth } from '../auth/AuthProvider'
import { removeBudget, saveBudget, updateBudget } from '../data/workspaceService'
import { useWorkspaceData } from '../data/useWorkspaceData'
import { useWorkspace } from '../workspaces/WorkspaceContext'
import type { Budget } from '../../types'

function budgetCategoryIcon(category: string) {
  const normalized = category.toLowerCase()
  if (normalized.includes('grocer')) return ShoppingCart
  if (normalized.includes('household')) return House
  if (normalized.includes('personal')) return Sparkles
  if (normalized.includes('appliance')) return PlugZap
  if (normalized.includes('book')) return BookOpen
  if (normalized.includes('technology') || normalized.includes('software')) return Laptop
  if (normalized.includes('equipment')) return Wrench
  if (normalized.includes('utilities')) return Zap
  if (normalized.includes('supplies') || normalized.includes('inventory') || normalized.includes('packag')) return Package
  return Tag
}

export function BudgetsPage() {
  const { user } = useAuth()
  const { selected, role } = useWorkspace()
  const { items, movements, budgets, error } = useWorkspaceData()
  const [dialogBudget, setDialogBudget] = useState<Budget | null | undefined>(undefined)
  const [deleteTarget, setDeleteTarget] = useState<Budget | null>(null)
  const [category, setCategory] = useState<string>(strings.categories[0])
  const [limit, setLimit] = useState(0)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const canWrite = role === 'owner' || role === 'editor'
  const categories = categoriesForWorkspace(selected?.type)
  const categoryByItem = useMemo(() => new Map(items.map((item) => [item.id, item.category])), [items])
  const spentByCategory = useMemo(() => {
    const result = new Map<string, number>()
    movements.filter((movement) => movement.type === 'in' && movement.at && isSameMonth(movement.at.toDate(), new Date()))
      .forEach((movement) => {
        const key = categoryByItem.get(movement.itemId) ?? categories[categories.length - 1]
        result.set(key, (result.get(key) ?? 0) + movement.qty * movement.unitPrice)
      })
    return result
  }, [movements, categoryByItem])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || !user) return
    const conflictingBudget = budgets.some((budget) => budget.id === category && budget.id !== dialogBudget?.id)
    if (conflictingBudget) {
      setFormError(strings.budgetCategoryExists)
      return
    }

    setSaving(true)
    setFormError('')
    try {
      if (dialogBudget) {
        await updateBudget(selected.id, user.uid, dialogBudget.id, category, limit)
      } else {
        await saveBudget(selected.id, user.uid, category, limit)
      }
      setDialogBudget(undefined)
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : strings.loadError)
    } finally {
      setSaving(false)
    }
  }

  async function deleteSelectedBudget() {
    if (!selected || !user || !deleteTarget) return
    setDeleting(true)
    setDeleteError('')
    try {
      await removeBudget(selected.id, user.uid, deleteTarget.id)
      setDeleteTarget(null)
    } catch (reason) {
      setDeleteError(reason instanceof Error ? reason.message : strings.loadError)
    } finally {
      setDeleting(false)
    }
  }

  function openAddBudget() {
    setCategory(categories[0])
    setLimit(0)
    setFormError('')
    setDialogBudget(null)
  }

  function openEditBudget(budget: Budget) {
    setCategory(budget.id)
    setLimit(budget.monthlyLimit)
    setFormError('')
    setDialogBudget(budget)
  }

  const totalBudget = budgets.reduce((sum, budget) => sum + budget.monthlyLimit, 0)
  const totalSpend = Array.from(spentByCategory.values()).reduce((sum, value) => sum + value, 0)

  useEffect(() => {
    if (!categories.some((entry) => entry === category)) setCategory(categories[0])
  }, [categories, category])

  return (
    <>
      <PageHeading eyebrow={selected?.name} title={strings.budgetsTitle} detail={strings.budgetsDetail}
        action={canWrite && <Button onClick={openAddBudget}><Plus size={16} />{strings.addBudget}</Button>} />
      {error && <ErrorState message={error} />}
      <section className="budget-summary">
        <span className="budget-summary-icon"><CircleDollarSign size={21} /></span>
        <div><span>{strings.totalMonthlyBudgets}</span><strong>{formatPeso(totalBudget)}</strong></div>
        <div className="budget-summary-divider" />
        <div><span>{strings.budgetSpentLabel}</span><strong>{formatPeso(totalSpend)}</strong></div>
        <span className="budget-summary-arrow"><ArrowUpRight size={18} /></span>
      </section>
      {budgets.length === 0 ? (
        <EmptyState title={strings.noBudgets} detail={strings.noBudgetsDetail} action={canWrite && <Button onClick={openAddBudget}><Plus size={16} />{strings.addBudget}</Button>} />
      ) : (
        <div className="budget-grid">{budgets.map((budget, index) => {
          const spent = spentByCategory.get(budget.id) ?? 0
          const percent = budget.monthlyLimit > 0 ? Math.min((spent / budget.monthlyLimit) * 100, 100) : (spent > 0 ? 100 : 0)
          const Icon = budgetCategoryIcon(budget.id)
          return <article className="budget-card" key={budget.id}>
            <div className="budget-card-top">
              <span className={`budget-category-icon category-tone-${index % 5}`}><Icon size={16} aria-hidden="true" /></span>
              <div className="budget-card-actions">
                <span className="budget-tag">{strings.monthly}</span>
                {canWrite && <>
                  <Button type="button" variant="unstyled" size="icon" className="icon-button budget-action-button" title={strings.editBudget} aria-label={`${strings.editBudget}: ${budget.id}`} onClick={() => openEditBudget(budget)}><Pencil size={15} /></Button>
                  <Button type="button" variant="unstyled" size="icon" className="icon-button budget-action-button budget-delete-button" title={strings.deleteBudget} aria-label={`${strings.deleteBudget}: ${budget.id}`} onClick={() => { setDeleteError(''); setDeleteTarget(budget) }}><Trash2 size={15} /></Button>
                </>}
              </div>
            </div>
            <h3>{budget.id}</h3>
            <div className="budget-amount"><strong>{formatPeso(spent)}</strong><span>of {formatPeso(budget.monthlyLimit)}</span></div>
            <div className="budget-progress"><span className={percent >= 90 ? 'near-limit' : ''} style={{ width: `${percent}%` }} /></div>
            <div className="budget-foot"><span>{percent >= 100 ? strings.monthlyLimitReached : `${formatPeso(Math.max(budget.monthlyLimit - spent, 0))} ${strings.remaining}`}</span><b>{Math.round(percent)}%</b></div>
          </article>
        })}</div>
      )}
      {dialogBudget !== undefined && <Modal title={dialogBudget ? strings.editBudgetTitle : strings.addBudget} onClose={() => setDialogBudget(undefined)}>
        <form className="form-stack" onSubmit={(event) => void submit(event)}>
          <Field label={strings.category}><Select value={category} onValueChange={setCategory} options={categories.map((entry) => ({ value: entry, label: entry }))} /></Field>
          <Field label={strings.monthlyBudget}><span className="currency-input"><span aria-hidden="true">₱</span><Input required type="number" min="0" step="0.01" value={limit} onChange={(event) => setLimit(Number(event.target.value))} /></span></Field>
          {formError && <div className="inline-error" role="alert">{formError}</div>}
          <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setDialogBudget(undefined)}>{strings.cancel}</Button><Button disabled={saving}>{saving ? strings.saving : dialogBudget ? strings.updateBudget : strings.saveBudget}</Button></div>
        </form>
      </Modal>}
      {deleteTarget && <Modal title={strings.deleteBudgetTitle} onClose={() => setDeleteTarget(null)}>
        <p className="dialog-copy">{strings.deleteBudgetPrompt.replace('{category}', deleteTarget.id)}</p>
        {deleteError && <div className="inline-error" role="alert">{deleteError}</div>}
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>{strings.cancel}</Button><Button type="button" variant="danger" onClick={() => void deleteSelectedBudget()} disabled={deleting}>{deleting ? strings.deleting : strings.deleteBudgetConfirm}</Button></div>
      </Modal>}
    </>
  )
}
