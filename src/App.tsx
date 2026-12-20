import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { LogOut, Moon, Sun } from 'lucide-react'
import { Button, ErrorState } from './components/ui'
import { AppLoadingSkeleton, RoutePageSkeleton, SignInPageSkeleton } from './components/page-skeletons'
import { firebaseReady } from './config/firebase'
import { useAuth } from './features/auth/AuthProvider'
import { SignInPage } from './features/auth/SignInPage'
import { WorkspaceDataProvider } from './features/data/useWorkspaceData'
import { WorkspaceLayout } from './features/layout/WorkspaceLayout'
import { WorkspaceDialog } from './features/workspaces/WorkspaceDialog'
import { useWorkspace, WorkspaceProvider } from './features/workspaces/WorkspaceContext'
import { strings } from './i18n/strings'

const ActivityPage = lazy(() => import('./features/activity/ActivityPage').then((module) => ({ default: module.ActivityPage })))
const BudgetsPage = lazy(() => import('./features/budgets/BudgetsPage').then((module) => ({ default: module.BudgetsPage })))
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const ExpensesPage = lazy(() => import('./features/expenses/ExpensesPage').then((module) => ({ default: module.ExpensesPage })))
const InventoryPage = lazy(() => import('./features/items/InventoryPage').then((module) => ({ default: module.InventoryPage })))
const SettingsPage = lazy(() => import('./features/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })))

export function App() {
  const { user, loading } = useAuth()
  const { pathname } = useLocation()
  const [dark, setDark] = useState(() => localStorage.getItem('stockly-theme') === 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('stockly-theme', dark ? 'dark' : 'light')
  }, [dark])

  if (!firebaseReady) {
    if (pathname !== '/login') return <Navigate to="/login" replace />
    return <SignInPage configMissing />
  }
  if (loading) {
    return pathname === '/login'
      ? <SignInPageSkeleton />
      : <AppLoadingSkeleton><RoutePageSkeleton pathname={pathname} /></AppLoadingSkeleton>
  }
  if (!user) {
    if (pathname !== '/login') return <Navigate to="/login" replace />
    return <SignInPage configMissing={false} />
  }

  return (
    <WorkspaceProvider>
      <WorkspaceGate dark={dark} onToggleTheme={() => setDark((value) => !value)} />
    </WorkspaceProvider>
  )
}

function WorkspaceGate({ dark, onToggleTheme }: { dark: boolean; onToggleTheme: () => void }) {
  const { pathname } = useLocation()
  const { workspaces, selected, loading, error, createWorkspace } = useWorkspace()
  const { error: authError, signOutUser } = useAuth()
  const [showDialog, setShowDialog] = useState(false)
  const [actionError, setActionError] = useState('')

  async function handleSignOut() {
    try {
      await signOutUser()
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : strings.signOutError)
    }
  }

  if (loading) return <SectionLoadingSkeleton />
  if (workspaces.length === 0 && pathname !== '/settings') {
    return (
      <main className="first-workspace-page">
        <div className="first-workspace-card">
          <div className="first-workspace-tools">
            <Button type="button" variant="unstyled" size="icon" className="icon-button" title={strings.theme} aria-label={strings.theme} onClick={onToggleTheme}>{dark ? <Sun size={18} /> : <Moon size={18} />}</Button>
            <Button type="button" variant="unstyled" className="first-workspace-signout" onClick={() => void handleSignOut()}><LogOut size={14} />{strings.signOut}</Button>
          </div>
          <span className="signin-icon">✳</span>
          <span className="eyebrow">{strings.brand} · {strings.workspaceEyebrow}</span>
          <h1>{strings.firstWorkspaceTitle}</h1>
          <p>{strings.firstWorkspaceDetail}</p>
          {error && <ErrorState message={error} />}
          {authError && <ErrorState message={authError} />}
          {actionError && <ErrorState message={actionError} />}
          <Button onClick={() => setShowDialog(true)}><span>＋</span>{strings.createWorkspace}</Button>
          {showDialog && <WorkspaceDialog onClose={() => setShowDialog(false)} onCreate={createWorkspace} />}
        </div>
      </main>
    )
  }

  if (!selected && pathname !== '/settings') return <SectionLoadingSkeleton />

  if (pathname === '/settings') {
    return <WorkspaceDataProvider workspaceId={selected?.id ?? ''}>
      <Suspense fallback={<SectionLoadingSkeleton />}>
        <Routes>
          <Route element={<WorkspaceLayout dark={dark} onToggleTheme={onToggleTheme} />}>
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </WorkspaceDataProvider>
  }

  if (!selected) return <SectionLoadingSkeleton />

  return <WorkspaceDataProvider key={selected.id} workspaceId={selected.id}>
    <Suspense fallback={<SectionLoadingSkeleton />}>
      <Routes>
        <Route element={<WorkspaceLayout dark={dark} onToggleTheme={onToggleTheme} />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/budgets" element={<BudgetsPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Suspense>
  </WorkspaceDataProvider>
}

function SectionLoadingSkeleton() {
  const { pathname } = useLocation()
  const { role } = useWorkspace()
  const showAction = role === 'owner' || role === 'editor'
  return <AppLoadingSkeleton><RoutePageSkeleton pathname={pathname} showAction={showAction} /></AppLoadingSkeleton>
}
