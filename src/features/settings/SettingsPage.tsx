import { useEffect, useState, type FormEvent } from 'react'
import { AlertTriangle, UserRound } from 'lucide-react'
import { Button, Field, Input, Modal, PageHeading } from '../../components/ui'
import { strings } from '../../i18n/strings'
import { deleteAccountWorkspaceData } from '../data/workspaceService'
import { useAuth } from '../auth/AuthProvider'
import { useWorkspace } from '../workspaces/WorkspaceContext'

export function SettingsPage() {
  const { user, reauthenticate, deleteAccount, updateDisplayName } = useAuth()
  const { workspaces } = useWorkspace()
  const [displayName, setDisplayName] = useState(user?.displayName ?? '')
  const [profileChanged, setProfileChanged] = useState(false)
  const [profileSyncFailed, setProfileSyncFailed] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [deletingAccount, setDeletingAccount] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const ownedWorkspaces = workspaces.filter((workspace) => workspace.members[user?.uid ?? ''] === 'owner')
  const joinedWorkspaces = workspaces.filter((workspace) => workspace.members[user?.uid ?? ''] !== 'owner')

  useEffect(() => {
    setDisplayName(user?.displayName ?? '')
  }, [user?.uid, user?.displayName])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavingProfile(true)
    setProfileError('')
    setProfileSaved(false)
    try {
      await updateDisplayName(displayName)
      setProfileChanged(false)
      setProfileSyncFailed(false)
      setProfileSaved(true)
    } catch (reason) {
      setProfileChanged(true)
      setProfileSyncFailed(true)
      setProfileError(reason instanceof Error ? reason.message : strings.profileSaveError)
    } finally {
      setSavingProfile(false)
    }
  }

  async function removeAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user || confirmation.trim() !== 'DELETE') return

    setDeletingAccount(true)
    setDeleteError('')
    try {
      await reauthenticate()
      await deleteAccountWorkspaceData(user.uid, workspaces)
      await deleteAccount()
    } catch (reason) {
      setDeleteError(reason instanceof Error ? reason.message : strings.accountDeleteError)
      setDeletingAccount(false)
    }
  }

  function closeDeleteDialog() {
    if (deletingAccount) return
    setShowDeleteDialog(false)
    setConfirmation('')
    setDeleteError('')
  }

  return (
    <>
      <PageHeading eyebrow={strings.settings} title={strings.settingsTitle} detail={strings.settingsDetail} />
      <div className="settings-stack">
        <section className="panel settings-profile-panel">
          <div className="settings-panel-heading">
            <span className="settings-account-icon"><UserRound size={18} /></span>
            <div><h2>{strings.profileSection}</h2><p>{strings.profileDetail}</p></div>
          </div>
          <form className="settings-profile-form" onSubmit={(event) => void saveProfile(event)}>
            <div className="settings-profile-avatar">
              {user?.photoURL
                ? <img src={user.photoURL} alt="" />
                : <span>{displayName.slice(0, 1).toUpperCase() || 'U'}</span>}
            </div>
            <div className="settings-profile-fields">
              <Field label={strings.profileNameLabel}>
                <Input
                  autoComplete="name"
                  maxLength={60}
                  required
                  value={displayName}
                  onChange={(event) => {
                    const nextName = event.target.value
                    setDisplayName(nextName)
                    setProfileChanged(nextName.trim() !== (user?.displayName ?? '') || profileSyncFailed)
                    setProfileError('')
                    setProfileSaved(false)
                  }}
                />
              </Field>
              <Field label={strings.profileEmailLabel}>
                <div className="settings-readonly-field"><span>{user?.email ?? ''}</span><small>Google account</small></div>
              </Field>
              {profileError && <div className="inline-error settings-profile-error" role="alert">{profileError}</div>}
              <div className="settings-profile-actions">
                {profileSaved && <span className="settings-save-status" role="status">{strings.profileSaved}</span>}
                <Button type="submit" disabled={savingProfile || !displayName.trim() || !profileChanged}>
                  {savingProfile ? strings.savingProfile : strings.saveProfileChanges}
                </Button>
              </div>
            </div>
          </form>
        </section>
        <section className="panel settings-danger-panel">
          <div className="settings-danger-copy">
            <span className="settings-danger-icon"><AlertTriangle size={17} /></span>
            <div><h2>{strings.deleteAccount}</h2><p>{strings.deleteAccountSummary}</p></div>
          </div>
          <Button type="button" variant="danger" onClick={() => { setDeleteError(''); setShowDeleteDialog(true) }}>
            {strings.deleteAccount}
          </Button>
        </section>
      </div>

      {showDeleteDialog && (
        <Modal title={strings.deleteAccountTitle} onClose={closeDeleteDialog}>
          <form className="form-stack" onSubmit={(event) => void removeAccount(event)}>
            <div className="workspace-delete-warning">
              <span><AlertTriangle size={19} /></span>
              <p>{strings.deleteAccountWarning}</p>
            </div>
            <div className="account-delete-counts">
              <span>{strings.accountDeleteOwnedWorkspaces}<strong>{ownedWorkspaces.length}</strong></span>
              <span>{strings.accountDeleteJoinedWorkspaces}<strong>{joinedWorkspaces.length}</strong></span>
            </div>
            <p className="dialog-copy">{strings.deleteAccountInstructions}</p>
            <Field label={strings.confirmDeleteAccount}>
              <Input autoFocus value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
            </Field>
            {deleteError && <div className="inline-error" role="alert">{deleteError}</div>}
            <div className="form-actions">
              <Button type="button" variant="secondary" disabled={deletingAccount} onClick={closeDeleteDialog}>{strings.cancel}</Button>
              <Button type="submit" variant="danger" disabled={deletingAccount || confirmation.trim() !== 'DELETE'}>
                {deletingAccount ? strings.deletingAccount : strings.deleteAccount}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
