import type { ReactNode } from 'react'
import { strings } from '../i18n/strings'

function SkeletonBlock({ className = '' }: { className?: string }) {
  return <span className={`skeleton-block ${className}`} aria-hidden="true" />
}

function SkeletonPage({ children }: { children: ReactNode }) {
  return (
    <div className="page-skeleton" role="status" aria-label={strings.loading} aria-busy="true">
      <span className="sr-only">{strings.loading}</span>
      {children}
    </div>
  )
}

export function RoutePageSkeleton({ pathname, showAction = true }: { pathname: string; showAction?: boolean }) {
  if (pathname.startsWith('/settings')) return <SettingsSkeleton />
  if (pathname.startsWith('/inventory')) return <InventorySkeleton showAction={showAction} />
  if (pathname.startsWith('/expenses')) return <ExpensesSkeleton showAction={showAction} />
  if (pathname.startsWith('/budgets')) return <BudgetsSkeleton showAction={showAction} />
  if (pathname.startsWith('/activity')) return <ActivitySkeleton showAction={showAction} />
  return <DashboardSkeleton showAction={showAction} />
}

function SkeletonNavGroup({ rows }: { rows: number }) {
  return (
    <div className="nav-group">
      <SkeletonBlock className="sk-shell-nav-caption" />
      {Array.from({ length: rows }, (_, index) => (
        <div className="nav-link" key={index}>
          <SkeletonBlock className="sk-shell-nav-icon" />
          <SkeletonBlock className="sk-shell-nav-label" />
        </div>
      ))}
    </div>
  )
}

export function AppLoadingSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell skeleton-app-shell" aria-busy="true">
      <aside className="sidebar skeleton-sidebar" aria-hidden="true">
        <div className="brand skeleton-brand">
          <SkeletonBlock className="sk-shell-brand-mark" />
          <span className="skeleton-brand-copy"><SkeletonBlock className="sk-shell-brand-name" /><SkeletonBlock className="sk-shell-brand-caption" /></span>
        </div>
        <nav className="side-nav">
          <SkeletonNavGroup rows={2} />
          <SkeletonNavGroup rows={3} />
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip skeleton-sidebar-tip">
            <SkeletonBlock className="sk-shell-tip-mark" />
            <SkeletonBlock className="sk-shell-tip-title" />
            <SkeletonBlock className="sk-shell-tip-detail" />
          </div>
          <div className="profile-button skeleton-profile">
            <SkeletonBlock className="sk-shell-profile-avatar" />
            <span className="profile-copy"><SkeletonBlock className="sk-shell-profile-name" /><SkeletonBlock className="sk-shell-profile-role" /></span>
            <SkeletonBlock className="sk-shell-profile-chevron" />
          </div>
        </div>
      </aside>
      <SkeletonBlock className="sk-shell-desktop-menu" />
      <div className="main-column">
        <header className="topbar skeleton-topbar" aria-hidden="true">
          <div className="topbar-leading skeleton-topbar-leading" data-sidebar-open="true">
            <span className="sk-shell-mobile-menu"><SkeletonBlock className="sk-shell-mobile-menu-icon" /></span>
            <div className="topbar-context">
              <div className="topbar-date">
                <SkeletonBlock className="sk-shell-date-icon" />
                <span className="topbar-date-copy"><SkeletonBlock className="sk-shell-date" /><SkeletonBlock className="sk-shell-today" /></span>
              </div>
              <div className="skeleton-weather"><SkeletonBlock className="sk-shell-weather-icon" /><span><SkeletonBlock className="sk-shell-temperature" /><SkeletonBlock className="sk-shell-weather-detail" /></span></div>
            </div>
          </div>
          <div className="topbar-search skeleton-topbar-search"><SkeletonBlock className="sk-shell-search-icon" /><SkeletonBlock className="sk-shell-search-field" /><SkeletonBlock className="sk-shell-search-shortcut" /></div>
          <div className="topbar-actions">
            <SkeletonBlock className="sk-shell-synced" />
            <SkeletonBlock className="sk-shell-theme" />
            <div className="topbar-workspace-wrap">
              <div className="workspace-picker topbar-workspace-picker skeleton-workspace-picker">
                <SkeletonBlock className="workspace-avatar" />
                <span className="workspace-picker-copy"><SkeletonBlock className="sk-shell-workspace-name" /><SkeletonBlock className="sk-shell-workspace-type" /></span>
                <SkeletonBlock className="sk-shell-workspace-chevron" />
              </div>
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="app-footer" aria-hidden="true"><SkeletonBlock className="sk-shell-footer-copy" /><SkeletonBlock className="sk-shell-footer-tagline" /></footer>
      </div>
      <nav className="mobile-nav skeleton-mobile-nav" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => <span className="mobile-nav-link" key={index}><SkeletonBlock className="sk-shell-mobile-icon" /><SkeletonBlock className="sk-shell-mobile-label" /></span>)}
      </nav>
    </div>
  )
}

export function SignInPageSkeleton() {
  return (
    <main className="signin-layout signin-page-skeleton" role="status" aria-label={strings.loading} aria-busy="true">
      <span className="sr-only">{strings.loading}</span>
      <section className="signin-story" aria-hidden="true">
        <div className="brand brand-light skeleton-signin-brand">
          <SkeletonBlock className="sk-signin-brand-mark" />
          <span className="sk-signin-brand-copy"><SkeletonBlock className="sk-signin-brand-name" /><SkeletonBlock className="sk-signin-brand-caption" /></span>
        </div>
        <div className="story-copy">
          <SkeletonBlock className="sk-signin-eyebrow" />
          <div className="sk-signin-headline">
            <SkeletonBlock className="sk-signin-heading-line" />
            <SkeletonBlock className="sk-signin-heading-line sk-signin-heading-short" />
            <SkeletonBlock className="sk-signin-heading-italic" />
          </div>
          <div className="sk-signin-description"><SkeletonBlock /><SkeletonBlock /></div>
          <div className="story-checks">
            {Array.from({ length: 3 }, (_, index) => <span key={index}><SkeletonBlock className="sk-signin-check-icon" /><SkeletonBlock className="sk-signin-check-label" /></span>)}
          </div>
        </div>
        <div className="story-footer"><SkeletonBlock className="sk-signin-footer-icon" /><SkeletonBlock className="sk-signin-footer-copy" /></div>
      </section>
      <section className="signin-panel" aria-hidden="true">
        <div className="signin-card skeleton-signin-card">
          <span className="signin-icon"><SkeletonBlock className="sk-signin-card-icon" /></span>
          <SkeletonBlock className="sk-signin-card-eyebrow" />
          <SkeletonBlock className="sk-signin-card-title" />
          <div className="sk-signin-card-detail"><SkeletonBlock /><SkeletonBlock /></div>
          <SkeletonBlock className="sk-signin-google-button" />
          <div className="signin-note"><SkeletonBlock className="sk-signin-note-icon" /><span><SkeletonBlock className="sk-signin-note-line" /><SkeletonBlock className="sk-signin-note-line sk-signin-note-line-short" /></span></div>
        </div>
        <div className="signin-legal"><SkeletonBlock className="sk-signin-legal" /></div>
      </section>
    </main>
  )
}

function PageHeadingSkeleton({ showAction = true }: { showAction?: boolean }) {
  return (
    <div className="page-heading skeleton-page-heading" aria-hidden="true">
      <div className="skeleton-heading-copy">
        <SkeletonBlock className="sk-eyebrow" />
        <SkeletonBlock className="sk-title" />
        <SkeletonBlock className="sk-detail" />
      </div>
      {showAction && <SkeletonBlock className="sk-action" />}
    </div>
  )
}

function StatCardSkeleton() {
  return (
    <article className="stat-card skeleton-stat-card" aria-hidden="true">
      <div className="stat-top"><SkeletonBlock className="sk-stat-label" /><SkeletonBlock className="sk-stat-icon" /></div>
      <SkeletonBlock className="sk-stat-value" />
      <SkeletonBlock className="sk-stat-foot" />
    </article>
  )
}

function PanelHeadingSkeleton({ withAction = false }: { withAction?: boolean }) {
  return (
    <div className="panel-heading" aria-hidden="true">
      <div className="skeleton-panel-heading-copy"><SkeletonBlock className="sk-panel-title" /><SkeletonBlock className="sk-panel-detail" /></div>
      {withAction && <SkeletonBlock className="sk-panel-action" />}
    </div>
  )
}

function SkeletonTable({ kind }: { kind: 'inventory' | 'expenses' }) {
  const inventory = kind === 'inventory'
  const columns = inventory
    ? ['item', 'category', 'location', 'quantity', 'price', 'status', 'actions']
    : ['expense-item', 'category', 'date', 'quantity', 'price', 'total']

  return (
    <div className="table-card skeleton-table-card" aria-hidden="true">
      <table className="data-table skeleton-table">
        <thead><tr>{columns.map((column) => <th key={column}><SkeletonBlock className={`sk-table-heading sk-${column}`} /></th>)}</tr></thead>
        <tbody>{Array.from({ length: 6 }, (_, index) => (
          <tr key={index}>
            {inventory ? (
              <>
                <td><div className="item-cell"><SkeletonBlock className="sk-table-avatar" /><span className="sk-cell-copy"><SkeletonBlock className="sk-cell-primary" /><SkeletonBlock className="sk-cell-secondary" /></span></div></td>
                <td><SkeletonBlock className="sk-table-pill" /></td>
                <td><SkeletonBlock className="sk-table-text sk-location" /></td>
                <td><SkeletonBlock className="sk-table-text sk-quantity" /></td>
                <td><SkeletonBlock className="sk-table-text sk-price" /></td>
                <td><SkeletonBlock className="sk-table-pill sk-status" /></td>
                <td><SkeletonBlock className="sk-table-action" /></td>
              </>
            ) : (
              <>
                <td><div className="expense-item"><SkeletonBlock className="sk-table-avatar sk-expense-avatar" /><SkeletonBlock className="sk-cell-primary sk-expense-name" /></div></td>
                <td><SkeletonBlock className="sk-table-pill" /></td>
                <td><SkeletonBlock className="sk-table-text sk-date" /></td>
                <td><SkeletonBlock className="sk-table-text sk-quantity" /></td>
                <td><SkeletonBlock className="sk-table-text sk-price" /></td>
                <td><SkeletonBlock className="sk-table-text sk-total" /></td>
              </>
            )}
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

export function DashboardSkeleton({ showAction = true }: { showAction?: boolean } = {}) {
  return (
    <SkeletonPage>
      <PageHeadingSkeleton showAction={showAction} />
      <div className="stat-grid">{Array.from({ length: 4 }, (_, index) => <StatCardSkeleton key={index} />)}</div>
      <div className="dashboard-grid">
        <section className="panel spending-panel skeleton-dashboard-panel">
          <PanelHeadingSkeleton withAction />
          <div className="skeleton-chart" aria-hidden="true">
            <div className="skeleton-chart-plot">
              {Array.from({ length: 5 }, (_, index) => <span className="skeleton-chart-gridline" key={index} />)}
              <div className="skeleton-chart-columns">
                {Array.from({ length: 6 }, (_, index) => <SkeletonBlock className="sk-chart-column" key={index} />)}
              </div>
            </div>
            <div className="skeleton-chart-labels">{Array.from({ length: 6 }, (_, index) => <SkeletonBlock className="sk-chart-label" key={index} />)}</div>
          </div>
        </section>
        <section className="panel stock-panel skeleton-dashboard-panel">
          <PanelHeadingSkeleton />
          <SkeletonBlock className="sk-stock-ring" />
          <div className="skeleton-stock-health"><SkeletonBlock className="sk-health-track" /><div><SkeletonBlock className="sk-health-legend" /><SkeletonBlock className="sk-health-legend" /></div></div>
          <div className="skeleton-low-stock-list">
            {Array.from({ length: 3 }, (_, index) => <div className="skeleton-low-stock-row" key={index}><SkeletonBlock className="sk-table-avatar" /><span><SkeletonBlock className="sk-cell-primary" /><SkeletonBlock className="sk-cell-secondary" /></span><SkeletonBlock className="sk-table-text sk-quantity" /></div>)}
          </div>
        </section>
        <section className="panel recent-panel skeleton-dashboard-panel">
          <PanelHeadingSkeleton withAction />
          <div className="skeleton-recent-list">
            {Array.from({ length: 5 }, (_, index) => <div className="skeleton-recent-row" key={index}><SkeletonBlock className="sk-recent-icon" /><span><SkeletonBlock className="sk-recent-primary" /><SkeletonBlock className="sk-recent-secondary" /></span></div>)}
          </div>
        </section>
      </div>
    </SkeletonPage>
  )
}

export function InventorySkeleton({ showAction = true }: { showAction?: boolean } = {}) {
  return (
    <SkeletonPage>
      <PageHeadingSkeleton showAction={showAction} />
      <div className="inventory-toolbar skeleton-inventory-toolbar" aria-hidden="true"><SkeletonBlock className="sk-category-select" /><SkeletonBlock className="sk-result-count" /></div>
      <SkeletonTable kind="inventory" />
    </SkeletonPage>
  )
}

export function ExpensesSkeleton({ showAction = true }: { showAction?: boolean } = {}) {
  return (
    <SkeletonPage>
      <PageHeadingSkeleton showAction={showAction} />
      <section className="expense-total-card skeleton-total-card" aria-hidden="true">
        <SkeletonBlock className="sk-total-icon" />
        <div><SkeletonBlock className="sk-total-label" /><SkeletonBlock className="sk-total-value" /></div>
        <SkeletonBlock className="sk-total-note" />
      </section>
      <div className="section-title-row skeleton-section-title" aria-hidden="true"><div><SkeletonBlock className="sk-section-title" /><SkeletonBlock className="sk-section-detail" /></div></div>
      <SkeletonTable kind="expenses" />
    </SkeletonPage>
  )
}

export function BudgetsSkeleton({ showAction = true }: { showAction?: boolean } = {}) {
  return (
    <SkeletonPage>
      <PageHeadingSkeleton showAction={showAction} />
      <section className="budget-summary skeleton-budget-summary" aria-hidden="true">
        <SkeletonBlock className="sk-summary-icon" />
        <div><SkeletonBlock className="sk-summary-label" /><SkeletonBlock className="sk-summary-value" /></div>
        <SkeletonBlock className="sk-summary-divider" />
        <div><SkeletonBlock className="sk-summary-label" /><SkeletonBlock className="sk-summary-value sk-summary-value-short" /></div>
      </section>
      <div className="budget-grid skeleton-budget-grid" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <article className="budget-card skeleton-budget-card" key={index}>
            <div className="budget-card-top"><SkeletonBlock className="sk-budget-icon" /><SkeletonBlock className="sk-budget-tag" /></div>
            <SkeletonBlock className="sk-budget-name" />
            <div className="sk-budget-amount"><SkeletonBlock className="sk-budget-spent" /><SkeletonBlock className="sk-budget-limit" /></div>
            <SkeletonBlock className="sk-budget-progress" />
            <div className="sk-budget-foot"><SkeletonBlock className="sk-budget-remaining" /><SkeletonBlock className="sk-budget-percent" /></div>
          </article>
        ))}
      </div>
    </SkeletonPage>
  )
}

export function ActivitySkeleton({ showAction = true }: { showAction?: boolean } = {}) {
  return (
    <SkeletonPage>
      <PageHeadingSkeleton showAction={showAction} />
      <div className="activity-layout skeleton-activity-layout">
        <section className="activity-timeline skeleton-activity-timeline" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => <div className="timeline-entry skeleton-timeline-entry" key={index}><SkeletonBlock className="sk-timeline-icon" /><span><SkeletonBlock className="sk-timeline-primary" /><SkeletonBlock className="sk-timeline-time" /></span></div>)}
        </section>
        <aside className="activity-insights skeleton-activity-insights" aria-hidden="true">
          <div className="activity-insights-heading"><SkeletonBlock className="sk-insights-title" /><SkeletonBlock className="sk-insights-badge" /></div>
          <div className="activity-month-card"><SkeletonBlock className="sk-month-icon" /><span><SkeletonBlock className="sk-month-total" /><SkeletonBlock className="sk-month-label" /></span></div>
          <div className="activity-summary-list">{Array.from({ length: 3 }, (_, index) => <div className="skeleton-summary-row" key={index}><SkeletonBlock className="sk-summary-row-icon" /><SkeletonBlock className="sk-summary-row-label" /><SkeletonBlock className="sk-summary-row-count" /></div>)}</div>
          <div className="skeleton-latest"><SkeletonBlock className="sk-latest-label" /><SkeletonBlock className="sk-latest-target" /><SkeletonBlock className="sk-latest-detail" /><SkeletonBlock className="sk-latest-time" /></div>
        </aside>
      </div>
    </SkeletonPage>
  )
}

export function SettingsSkeleton() {
  return (
    <SkeletonPage>
      <PageHeadingSkeleton showAction={false} />
      <div className="settings-stack skeleton-settings-stack" aria-hidden="true">
        <section className="panel settings-profile-panel skeleton-settings-profile">
          <div className="settings-panel-heading">
            <SkeletonBlock className="sk-settings-heading-icon" />
            <span><SkeletonBlock className="sk-settings-title" /><SkeletonBlock className="sk-settings-detail" /></span>
          </div>
          <div className="settings-profile-form">
            <SkeletonBlock className="settings-profile-avatar sk-settings-avatar" />
            <div className="settings-profile-fields">
              <span className="sk-settings-field"><SkeletonBlock className="sk-settings-label" /><SkeletonBlock className="sk-settings-input" /></span>
              <span className="sk-settings-field"><SkeletonBlock className="sk-settings-label sk-settings-label-email" /><SkeletonBlock className="sk-settings-input" /></span>
              <div className="settings-profile-actions"><SkeletonBlock className="sk-settings-save" /></div>
            </div>
          </div>
        </section>
        <section className="panel settings-danger-panel skeleton-settings-danger">
          <div className="settings-danger-copy">
            <SkeletonBlock className="sk-settings-danger-icon" />
            <div><SkeletonBlock className="sk-settings-danger-title" /><SkeletonBlock className="sk-settings-danger-detail" /><SkeletonBlock className="sk-settings-danger-detail sk-settings-danger-detail-short" /></div>
          </div>
          <SkeletonBlock className="sk-settings-danger-button" />
        </section>
      </div>
    </SkeletonPage>
  )
}
