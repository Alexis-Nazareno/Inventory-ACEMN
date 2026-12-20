import { useEffect, useRef, useState, type FormEvent } from 'react'
import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Activity,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  Command,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Moon,
  PackageSearch,
  Plus,
  Search,
  Settings2,
  Sun,
  X,
} from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspace } from '../workspaces/WorkspaceContext'
import { WorkspaceDialog } from '../workspaces/WorkspaceDialog'
import { WorkspaceManagementDialog } from '../workspaces/WorkspaceManagementDialog'
import { AppLoadingSkeleton, RoutePageSkeleton } from '../../components/page-skeletons'
import { Button, ErrorState, Input } from '../../components/ui'
import { strings } from '../../i18n/strings'
import type { Workspace } from '../../types'
import { useWorkspaceData } from '../data/useWorkspaceData'
import { WeatherWidget } from './WeatherWidget'

const navItems = [
  { to: '/dashboard', label: strings.nav.overview, icon: LayoutDashboard },
  { to: '/inventory', label: strings.nav.inventory, icon: PackageSearch },
  { to: '/expenses', label: strings.nav.expenses, icon: CircleDollarSign },
  { to: '/budgets', label: strings.nav.budgets, icon: Command },
  { to: '/activity', label: strings.nav.activity, icon: Activity },
]

export function WorkspaceLayout({ dark, onToggleTheme }: { dark: boolean; onToggleTheme: () => void }) {
  const { user, signOutUser, error: authError } = useAuth()
  const { workspaces, selected, role, selectWorkspace, createWorkspace, renameWorkspace, deleteWorkspace, error: workspaceError } = useWorkspace()
  const { loading: dataLoading } = useWorkspaceData()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [showWorkspaceDialog, setShowWorkspaceDialog] = useState(false)
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(() => window.matchMedia('(min-width: 821px)').matches)
  const [workspaceToManageId, setWorkspaceToManageId] = useState<string | null>(null)
  const [signOutError, setSignOutError] = useState('')
  const [quickSearch, setQuickSearch] = useState('')
  const footerCopyright = strings.footerCopyright.replace('{year}', String(new Date().getFullYear()))
  const todayDate = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())
  const workspaceMenuWrapRef = useRef<HTMLDivElement>(null)
  const profileMenuWrapRef = useRef<HTMLDivElement>(null)
  const quickSearchRef = useRef<HTMLInputElement>(null)
  const navGroups = [
    { label: strings.primaryNavGroup, items: navItems.slice(0, 2) },
    { label: strings.insightsNavGroup, items: navItems.slice(2) },
  ]
  const workspaceToManage: Workspace | null = workspaces.find((workspace) => workspace.id === workspaceToManageId) ?? null
  const showAction = role === 'owner' || role === 'editor'

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 821px)')
    function syncSidebarForViewport() {
      setSidebarOpen(desktopQuery.matches)
    }

    syncSidebarForViewport()
    desktopQuery.addEventListener('change', syncSidebarForViewport)
    return () => desktopQuery.removeEventListener('change', syncSidebarForViewport)
  }, [])

  useEffect(() => {
    setQuickSearch(location.pathname === '/inventory' ? searchParams.get('search') ?? '' : '')
  }, [location.pathname, searchParams])

  useEffect(() => {
    function focusQuickSearch(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      quickSearchRef.current?.focus()
    }

    document.addEventListener('keydown', focusQuickSearch)
    return () => document.removeEventListener('keydown', focusQuickSearch)
  }, [])

  useEffect(() => {
    if (!showWorkspaceMenu && !showProfileMenu) return

    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target as Node
      if (showWorkspaceMenu && !workspaceMenuWrapRef.current?.contains(target)) setShowWorkspaceMenu(false)
      if (showProfileMenu && !profileMenuWrapRef.current?.contains(target)) setShowProfileMenu(false)
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setShowWorkspaceMenu(false)
      setShowProfileMenu(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [showWorkspaceMenu, showProfileMenu])

  useEffect(() => {
    if (!sidebarOpen || window.matchMedia('(min-width: 821px)').matches) return

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  function closeSidebarAfterNavigation() {
    if (window.matchMedia('(max-width: 820px)').matches) setSidebarOpen(false)
  }

  function toggleSidebar() {
    setShowWorkspaceMenu(false)
    setShowProfileMenu(false)
    setSidebarOpen((open) => !open)
  }

  async function handleSignOut() {
    setShowProfileMenu(false)
    try {
      await signOutUser()
    } catch (reason) {
      setSignOutError(reason instanceof Error ? reason.message : strings.signOutError)
    }
  }

  if (dataLoading) {
    return <AppLoadingSkeleton><RoutePageSkeleton pathname={location.pathname} showAction={showAction} /></AppLoadingSkeleton>
  }

  function updateQuickSearch(value: string) {
    setQuickSearch(value)
    if (location.pathname !== '/inventory') return

    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('new')
    if (value) nextParams.set('search', value)
    else nextParams.delete('search')
    setSearchParams(nextParams, { replace: true })
  }

  function submitQuickSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextParams = new URLSearchParams()
    const query = quickSearch.trim()
    if (query) nextParams.set('search', query)
    const search = nextParams.toString()
    navigate({ pathname: '/inventory', search: search ? `?${search}` : '' })
  }

  return (
    <div className="app-shell">
      <aside id="primary-sidebar" className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-brand-row">
          <NavLink className="brand" to="/dashboard" onClick={closeSidebarAfterNavigation}>
            <span className="brand-mark"><img className="brand-animation" src="/stockly-loading.gif" alt="" aria-hidden="true" /></span>
            <span>{strings.brand}<small>{strings.brandCaption}</small></span>
          </NavLink>
          <Button type="button" variant="unstyled" size="icon" className="mobile-sidebar-close" aria-label="Close navigation menu" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </Button>
        </div>
        <nav className="side-nav" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <span className="sidebar-caption">{group.label}</span>
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={closeSidebarAfterNavigation} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-mark">✳</span>
            <strong>{strings.sidebarThought}</strong>
            <p>{strings.sidebarDetail}</p>
          </div>
          <div className="profile-menu-wrap" ref={profileMenuWrapRef}>
            {showProfileMenu && (
              <div className="profile-menu" role="menu">
                <div className="profile-menu-heading">{user?.email ?? strings.workspaceMember}</div>
                <Button type="button" variant="unstyled" className="profile-menu-action profile-menu-settings" role="menuitem" onClick={() => {
                  setShowProfileMenu(false)
                  navigate('/settings')
                  closeSidebarAfterNavigation()
                }}><Settings2 size={16} />{strings.settings}</Button>
                <Button type="button" variant="unstyled" className="profile-menu-action" role="menuitem" onClick={() => void handleSignOut()}><LogOut size={16} />{strings.signOut}</Button>
              </div>
            )}
            <Button type="button" variant="unstyled" className="profile-button" aria-haspopup="menu" aria-expanded={showProfileMenu} onClick={() => {
              setShowWorkspaceMenu(false)
              setShowProfileMenu((open) => !open)
            }}>
              {user?.photoURL
                ? <img src={user.photoURL} alt="" className="avatar" />
                : <span className="avatar avatar-fallback">{user?.displayName?.slice(0, 1) ?? 'U'}</span>}
              <span className="profile-copy"><strong>{user?.displayName ?? 'Your account'}</strong><small>{role ?? strings.workspaceMember}</small></span>
              {showProfileMenu ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </Button>
          </div>
        </div>
      </aside>
      <Button
        type="button"
        variant="unstyled"
        size="icon"
        className="sidebar-toggle-button desktop-sidebar-toggle"
        aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        aria-expanded={sidebarOpen}
        aria-controls="primary-sidebar"
        data-sidebar-open={sidebarOpen}
        onClick={toggleSidebar}
      >
          <img className="sidebar-toggle-image" src="/sidebar-slide-control.png" alt="" aria-hidden="true" draggable={false} />
      </Button>
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-leading" data-sidebar-open={sidebarOpen}>
            <Button
              type="button"
              variant="unstyled"
              size="icon"
              className="sidebar-toggle-button mobile-sidebar-toggle"
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-expanded={sidebarOpen}
              aria-controls="primary-sidebar"
              onClick={toggleSidebar}
            >
              <img className="sidebar-toggle-image" src="/sidebar-slide-control.png" alt="" aria-hidden="true" draggable={false} />
            </Button>
            <div className="topbar-context">
              <div className="topbar-date">
                <span className="topbar-date-icon"><CalendarDays size={17} /></span>
                <span className="topbar-date-copy"><strong>{todayDate}</strong><small>{strings.today}</small></span>
              </div>
              <WeatherWidget />
            </div>
          </div>
          <form className="topbar-search" role="search" onSubmit={submitQuickSearch}>
            <Search size={17} aria-hidden="true" />
            <Input
              ref={quickSearchRef}
              type="search"
              aria-label={strings.quickSearch}
              aria-keyshortcuts="Control+K Meta+K"
              placeholder={strings.quickSearch}
              value={quickSearch}
              onChange={(event) => updateQuickSearch(event.target.value)}
            />
            <kbd>{strings.searchShortcut}</kbd>
          </form>
          <div className="topbar-actions">
            <span className="secure-pill"><span /> {strings.synced}</span>
            <Button type="button" variant="unstyled" size="icon" className="icon-button theme-toggle" title={strings.theme} aria-label={strings.theme} onClick={onToggleTheme}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <div className="topbar-workspace-wrap" ref={workspaceMenuWrapRef}>
              <Button type="button" variant="unstyled" className="workspace-picker topbar-workspace-picker" aria-haspopup="menu" aria-expanded={showWorkspaceMenu} onClick={() => {
                setShowProfileMenu(false)
                setShowWorkspaceMenu((open) => !open)
              }}>
                <span className="workspace-avatar">{selected?.name.slice(0, 1).toUpperCase() ?? 'S'}</span>
                <span className="workspace-picker-copy"><strong>{selected?.name ?? strings.workspaces}</strong><small>{selected?.type ?? strings.workspaceEmpty}</small></span>
                {showWorkspaceMenu ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </Button>
              {showWorkspaceMenu && (
                <div className="workspace-menu" role="menu">
                  <div className="workspace-menu-heading" role="presentation">
                    <span>{strings.workspaces}</span>
                    <span>{workspaces.length}</span>
                  </div>
                  {workspaces.map((workspace) => {
                    const isSelected = selected?.id === workspace.id
                    const canManageWorkspace = Boolean(user && workspace.members[user.uid] === 'owner')
                    return (
                      <div className="workspace-menu-row" role="presentation" key={workspace.id}>
                        <Button
                          type="button"
                          variant="unstyled"
                          className={`workspace-menu-option ${isSelected ? 'selected' : ''}`}
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => { selectWorkspace(workspace.id); setShowWorkspaceMenu(false) }}
                        >
                          <span className="workspace-menu-avatar">{workspace.name.slice(0, 1).toUpperCase()}</span>
                          <span className="workspace-menu-copy"><strong>{workspace.name}</strong><small>{workspace.type}</small></span>
                          {isSelected && <span className="workspace-menu-check"><Check size={14} /></span>}
                        </Button>
                        {canManageWorkspace && (
                          <Button
                            type="button"
                            variant="unstyled"
                            size="icon"
                            className="workspace-menu-actions"
                            role="menuitem"
                            aria-haspopup="dialog"
                            aria-label={`${strings.manageWorkspace}: ${workspace.name}`}
                            title={strings.manageWorkspace}
                            onClick={() => { setShowWorkspaceMenu(false); setWorkspaceToManageId(workspace.id) }}
                          >
                            <MoreHorizontal size={17} />
                          </Button>
                        )}
                      </div>
                    )
                  })}
                  <Button type="button" variant="unstyled" className="workspace-create-option" onClick={() => { setShowWorkspaceMenu(false); setShowWorkspaceDialog(true) }}>
                    <span className="workspace-create-icon"><Plus size={16} /></span>
                    <span>{strings.createWorkspace}</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="page-content">
          {workspaceError && <ErrorState message={workspaceError} />}
          {signOutError && <ErrorState message={signOutError} />}
          {authError && <ErrorState message={authError} />}
          <Outlet />
        </main>
        <footer className="app-footer"><span>{footerCopyright}</span><span>{strings.footerTagline}</span></footer>
      </div>
      <nav className="mobile-nav" aria-label="Main navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={19} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {sidebarOpen && window.matchMedia('(max-width: 820px)').matches && <button type="button" className="mobile-sidebar-backdrop" aria-label="Close navigation menu" onClick={() => setSidebarOpen(false)} />}
      {showWorkspaceDialog && <WorkspaceDialog onClose={() => setShowWorkspaceDialog(false)} onCreate={createWorkspace} />}
      {workspaceToManage && <WorkspaceManagementDialog
        key={workspaceToManage.id}
        workspace={workspaceToManage}
        onClose={() => setWorkspaceToManageId(null)}
        onRename={(name) => renameWorkspace(workspaceToManage.id, name)}
        onDelete={() => deleteWorkspace(workspaceToManage.id)}
      />}
    </div>
  )
}
