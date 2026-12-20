import { isSameMonth } from 'date-fns'
import { ArrowDownLeft, ArrowUpRight, Boxes, CalendarDays, Pencil, Plus, Settings2, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState, ErrorState, PageHeading } from '../../components/ui'
import { activityActionLabel, strings } from '../../i18n/strings'
import { formatRelative } from '../../lib/format'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspaceData } from '../data/useWorkspaceData'
import { useWorkspace } from '../workspaces/WorkspaceContext'

function activityIcon(action: string) {
  if (action === strings.activityActionKeys.itemRemoved) return Trash2
  if (action === strings.activityActionKeys.itemUpdated) return Pencil
  if (action === strings.activityActionKeys.budgetSet) return Settings2
  if (action === strings.activityActionKeys.stockAdded) return ArrowDownLeft
  if (action === strings.activityActionKeys.stockUsed) return ArrowUpRight
  return Boxes
}

export function ActivityPage() {
  const { user } = useAuth()
  const { selected, role } = useWorkspace()
  const { activity, error } = useWorkspaceData()
  const monthActivity = activity.filter((entry) => entry.at && isSameMonth(entry.at.toDate(), new Date()))
  const countActions = (actions: string[]) => monthActivity.filter((entry) => actions.includes(entry.action)).length
  const actionKeys = strings.activityActionKeys
  const summaryRows = [
    {
      label: strings.activityStockChanges,
      count: countActions([actionKeys.stockAdded, actionKeys.stockUsed, actionKeys.stockAdjusted]),
      Icon: ArrowDownLeft,
      tone: 'stock',
    },
    {
      label: strings.activityInventoryChanges,
      count: countActions([actionKeys.itemAdded, actionKeys.itemUpdated, actionKeys.itemRemoved]),
      Icon: Boxes,
      tone: 'inventory',
    },
    {
      label: strings.activityBudgetChanges,
      count: countActions([actionKeys.budgetSet]),
      Icon: Settings2,
      tone: 'budget',
    },
  ]
  const latestActivity = activity[0]

  return (
    <>
      <PageHeading eyebrow={selected?.name} title={strings.activityTitle} detail={strings.activityDetail}
        action={(role === 'owner' || role === 'editor') && <Link className="button" to="/inventory?new=1"><Plus size={16} />{strings.addItem}</Link>} />
      {error && <ErrorState message={error} />}
      {activity.length === 0 ? (
        <EmptyState title={strings.noActivity} detail={strings.sharedActivityEmpty} action={<Link className="button button-secondary" to="/inventory?new=1"><Plus size={16} />{strings.addFirstItem}</Link>} />
      ) : (
        <div className="activity-layout">
          <section className="activity-timeline">
            {activity.map((entry) => {
              const Icon = activityIcon(entry.action)
              return <article className="timeline-entry" key={entry.id}>
                <span className="timeline-icon"><Icon size={16} /></span>
                <div className="timeline-body"><p><strong>{entry.by === user?.uid ? strings.you : strings.member}</strong> {activityActionLabel(entry.action)} <b>{entry.target}</b></p><span>{formatRelative(entry.at)}</span></div>
              </article>
            })}
          </section>
          <aside className="activity-insights" aria-label={strings.activityOverviewTitle}>
            <div className="activity-insights-heading">
              <h2>{strings.activityOverviewTitle}</h2>
              <span>{strings.activityThisMonth}</span>
            </div>
            <div className="activity-month-card">
              <span className="activity-month-icon"><CalendarDays size={18} /></span>
              <div><strong>{monthActivity.length}</strong><span>{strings.activityMonthUpdates}</span></div>
            </div>
            <div className="activity-summary-list">
              {summaryRows.map(({ label, count, Icon, tone }) => (
                <div className={`activity-summary-row activity-summary-${tone}`} key={label}>
                  <span className="activity-summary-icon"><Icon size={16} /></span>
                  <span>{label}</span>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
            {latestActivity && (
              <div className="activity-latest-card">
                <span>{strings.activityLatestUpdate}</span>
                <strong>{latestActivity.target}</strong>
                <p>{activityActionLabel(latestActivity.action)}</p>
                <time>{formatRelative(latestActivity.at)}</time>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  )
}
