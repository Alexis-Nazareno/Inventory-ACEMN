import { useMemo } from 'react'
import { isSameMonth, startOfMonth, subMonths, format } from 'date-fns'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowDownRight, ArrowUpRight, Boxes, CircleDollarSign, PackageCheck, Plus, TriangleAlert } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState, ErrorState, PageHeading } from '../../components/ui'
import { activityActionLabel, strings } from '../../i18n/strings'
import { formatPeso, formatRelative } from '../../lib/format'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspaceData } from '../data/useWorkspaceData'
import { useWorkspace } from '../workspaces/WorkspaceContext'

export function DashboardPage() {
  const { user } = useAuth()
  const { role } = useWorkspace()
  const { items, movements, activity, error } = useWorkspaceData()
  const now = new Date()
  const lowStock = items.filter((item) => item.quantity <= item.minStock)
  const inventoryValue = items.reduce((total, item) => total + item.quantity * item.unitPrice, 0)
  const monthExpenses = movements.filter((movement) => movement.type === 'in' && movement.at && isSameMonth(movement.at.toDate(), now))
  const spent = monthExpenses.reduce((total, movement) => total + movement.qty * movement.unitPrice, 0)
  const totalUnits = items.reduce((total, item) => total + item.quantity, 0)
  const chartData = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const month = startOfMonth(subMonths(now, 5 - index))
    const amount = movements
      .filter((movement) => movement.type === 'in' && movement.at && isSameMonth(movement.at.toDate(), month))
      .reduce((sum, movement) => sum + movement.qty * movement.unitPrice, 0)
    return { month: format(month, 'MMM'), amount }
  }), [movements])

  return (
    <>
      <PageHeading eyebrow={`${strings.greeting}, ${user?.displayName?.split(' ')[0] ?? 'there'}`} title={strings.dashboardTitle} detail={strings.dashboardDetail}
        action={(role === 'owner' || role === 'editor') && <Link className="button" to="/inventory?new=1"><Plus size={16} />{strings.addItem}</Link>} />
      {error && <ErrorState message={error} />}
      <div className="stat-grid">
        <StatCard label={strings.stockOnHand} value={`${totalUnits.toLocaleString('en-PH')}`} icon={<Boxes size={18} />} tone="indigo" foot={`${items.length} different ${items.length === 1 ? 'item' : 'items'}`} />
        <StatCard label={strings.inventoryValue} value={formatPeso(inventoryValue)} icon={<PackageCheck size={18} />} tone="teal" foot="Based on unit price × quantity" />
        <StatCard label={strings.lowStock} value={`${lowStock.length}`} icon={<TriangleAlert size={18} />} tone="amber" foot={lowStock.length ? 'Worth a quick look' : 'Everything is looking good'} />
        <StatCard label={strings.monthlySpend} value={formatPeso(spent)} icon={<CircleDollarSign size={18} />} tone="rose" foot={strings.monthlyPurchaseFoot} />
      </div>
      <div className="dashboard-grid">
        <section className="panel spending-panel">
          <div className="panel-heading"><div><h2>{strings.spendingTrend}</h2><p>{strings.spendingTrendDetail}</p></div><span className="chart-period">{strings.lastSixMonths}</span></div>
          {movements.length === 0 ? <EmptyState title={strings.noActivity} detail={strings.stockTrendEmpty} action={<Link className="button button-secondary" to="/inventory"><ArrowDownLeft size={16} />{strings.movement}</Link>} /> : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 3, bottom: 0 }}>
                  <defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.2} /><stop offset="95%" stopColor="var(--primary)" stopOpacity={0.01} /></linearGradient></defs>
                  <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--chart-label)', fontSize: 11 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--chart-label)', fontSize: 11 }} tickFormatter={(value: number) => value >= 1000 ? `₱${Math.round(value / 1000)}k` : `₱${value}`} width={45} />
                  <Tooltip formatter={(value) => formatPeso(Number(value))} contentStyle={{ color: 'var(--foreground)', backgroundColor: 'var(--chart-tooltip)', borderRadius: 12, border: '1px solid var(--border)', boxShadow: '0 8px 24px rgb(26 39 74 / 12%)', fontSize: 12 }} />
                  <Area type="monotone" dataKey="amount" stroke="var(--primary)" strokeWidth={2.5} fill="url(#spendFill)" activeDot={{ r: 5, fill: 'var(--primary)', stroke: 'var(--card)', strokeWidth: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
        <section className="panel stock-panel">
          <div className="panel-heading"><div><h2>{strings.stockHealth}</h2><p>{strings.currentStockLevels}</p></div><span className="stock-ring-label">{items.length ? `${Math.round(((items.length - lowStock.length) / items.length) * 100)}%` : '—'}</span></div>
          <div className="stock-health">
            <div className="health-track"><span style={{ width: `${items.length ? ((items.length - lowStock.length) / items.length) * 100 : 0}%` }} /></div>
            <div className="health-legend"><span><i className="legend-dot healthy" /> {strings.inGoodShape} <strong>{items.length - lowStock.length}</strong></span><span><i className="legend-dot low" /> {strings.runningLow} <strong>{lowStock.length}</strong></span></div>
          </div>
          <div className="low-stock-list">
            {lowStock.slice(0, 3).map((item) => <div key={item.id} className="low-stock-row"><span className="low-stock-avatar">{item.name.slice(0, 1)}</span><span><strong>{item.name}</strong><small>Reorder at {item.minStock} {item.unit}</small></span><b>{item.quantity} <small>{item.unit}</small></b></div>)}
            {lowStock.length === 0 && <div className="all-good"><span>✓</span> {strings.allStockedUp}</div>}
            {lowStock.length > 3 && <span className="more-note">+{lowStock.length - 3} more items need attention</span>}
          </div>
        </section>
        <section className="panel recent-panel">
          <div className="panel-heading"><div><h2>{strings.recentActivity}</h2><p>{strings.activityChanges}</p></div><a className="text-link" href="/activity">{strings.seeAll} <ArrowUpRight size={14} /></a></div>
          {activity.length === 0 ? <EmptyState title={strings.noActivity} detail="Changes to this workspace will show up here." action={<Link className="button button-secondary" to="/inventory?new=1"><Plus size={16} />{strings.addFirstItem}</Link>} /> : (
            <div className="activity-list">{activity.slice(0, 5).map((entry) => (
              <div className="activity-row" key={entry.id}><span className="activity-dot"><ArrowDownRight size={14} /></span><span className="activity-copy"><strong>{activityActionLabel(entry.action)}</strong> {entry.target}<small>{entry.by === user?.uid ? strings.you : strings.member} · {formatRelative(entry.at)}</small></span></div>
            ))}</div>
          )}
        </section>
      </div>
    </>
  )
}

function StatCard({ label, value, icon, tone, foot }: { label: string; value: string; icon: React.ReactNode; tone: string; foot: string }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-foot"><i />{foot}</span>
    </article>
  )
}
