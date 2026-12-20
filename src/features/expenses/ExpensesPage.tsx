import { isSameMonth } from 'date-fns'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, CircleDollarSign } from 'lucide-react'
import { EmptyState, ErrorState, PageHeading } from '../../components/ui'
import { strings } from '../../i18n/strings'
import { categoriesForWorkspace } from '../../i18n/strings'
import { formatDate, formatPeso } from '../../lib/format'
import { useWorkspaceData } from '../data/useWorkspaceData'
import { useWorkspace } from '../workspaces/WorkspaceContext'

export function ExpensesPage() {
  const { selected, role } = useWorkspace()
  const { items, movements, error } = useWorkspaceData()
  const incoming = movements.filter((movement) => movement.type === 'in')
  const thisMonth = incoming
    .filter((movement) => movement.at && isSameMonth(movement.at.toDate(), new Date()))
    .reduce((sum, movement) => sum + movement.qty * movement.unitPrice, 0)
  const categoryByItem = new Map(items.map((item) => [item.id, item.category]))
  const fallbackCategory = categoriesForWorkspace(selected?.type).slice(-1)[0] ?? 'Other'

  return (
    <>
      <PageHeading eyebrow={selected?.name} title={strings.expensesTitle} detail={strings.expensesDetail}
        action={(role === 'owner' || role === 'editor') && <Link className="button" to="/inventory"><ArrowDownLeft size={16} />{strings.movement}</Link>} />
      {error && <ErrorState message={error} />}
      <section className="expense-total-card">
        <span className="expense-total-icon"><CircleDollarSign size={21} /></span>
        <div><span>{strings.spentThisMonth}</span><strong>{formatPeso(thisMonth)}</strong></div>
        <span className="expense-total-note"><ArrowDownLeft size={15} /> {strings.stockPurchases}</span>
      </section>
      <div className="section-title-row"><div><h2>{strings.purchaseHistory}</h2><p>{incoming.length} {strings.purchasesRecorded} {incoming.length === 1 ? 'purchase' : 'purchases'}</p></div></div>
      {incoming.length === 0 ? (
        <EmptyState title={strings.noExpenses} detail={strings.noExpensesDetail} icon={<CircleDollarSign size={22} />} action={<Link className="button button-secondary" to="/inventory"><ArrowDownLeft size={16} />{strings.movement}</Link>} />
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead><tr><th>{strings.item}</th><th>{strings.category}</th><th>{strings.itemDateTotal[1]}</th><th>{strings.quantity}</th><th>{strings.unitPriceLabel}</th><th>{strings.itemDateTotal[2]}</th></tr></thead>
            <tbody>{incoming.map((movement) => (
              <tr key={movement.id}>
                <td><div className="expense-item"><span className="expense-badge"><ArrowDownLeft size={15} /></span><strong>{movement.itemName}</strong></div></td>
                <td><span className="category-tag">{categoryByItem.get(movement.itemId) ?? fallbackCategory}</span></td>
                <td className="muted-cell">{formatDate(movement.at)}</td>
                <td>{movement.qty}</td>
                <td>{formatPeso(movement.unitPrice)}</td>
                <td><strong>{formatPeso(movement.qty * movement.unitPrice)}</strong></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  )
}
