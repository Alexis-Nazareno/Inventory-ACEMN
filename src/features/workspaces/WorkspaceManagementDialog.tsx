import { useState, type FormEvent } from 'react'
import { AlertTriangle } from 'lucide-react'
import type { Workspace } from '../../types'
import { strings } from '../../i18n/strings'
import { Button, Field, Input, Modal } from '../../components/ui'

export function WorkspaceManagementDialog({ workspace, onClose, onRename, onDelete }: {
  workspace: Workspace
  onClose: () => void
  onRename: (name: string) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const [name, setName] = useState(workspace.name)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function close() {
    if (!busy) onClose()
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onRename(name)
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : strings.unknownWorkspaceUpdateError)
    } finally {
      setBusy(false)
    }
  }

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (confirmation.trim() !== workspace.name) return
    setBusy(true)
    setError('')
    try {
      await onDelete()
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : strings.unknownWorkspaceUpdateError)
    } finally {
      setBusy(false)
    }
  }

  if (confirmingDelete) {
    return (
      <Modal title={strings.deleteWorkspaceTitle} onClose={close}>
        <form className="form-stack" onSubmit={(event) => void remove(event)}>
          <div className="workspace-delete-warning">
            <span><AlertTriangle size={19} /></span>
            <p>{strings.deleteWorkspaceWarning.replace('{name}', workspace.name)}</p>
          </div>
          {workspace.deleting && <p className="workspace-delete-progress" role="status">{strings.workspaceDeletionInProgress}</p>}
          <p className="dialog-copy">{strings.deleteWorkspaceInstructions}</p>
          <Field label={strings.confirmWorkspaceName}>
            <Input autoFocus value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder={workspace.name} />
          </Field>
          {error && <div className="inline-error" role="alert">{error}</div>}
          <div className="form-actions">
            <Button type="button" variant="secondary" disabled={busy} onClick={() => { setConfirmingDelete(false); setError('') }}>{strings.cancel}</Button>
            <Button type="submit" variant="danger" disabled={busy || confirmation.trim() !== workspace.name}>
              {busy ? strings.deletingWorkspace : workspace.deleting ? strings.continueWorkspaceDeletion : strings.deleteWorkspacePermanently}
            </Button>
          </div>
        </form>
      </Modal>
    )
  }

  return (
    <Modal title={strings.manageWorkspace} onClose={close}>
      <form className="form-stack" onSubmit={(event) => void save(event)}>
        <Field label={strings.workspaceName}>
          <Input autoFocus required maxLength={60} value={name} disabled={busy || workspace.deleting} onChange={(event) => setName(event.target.value)} />
        </Field>
        {workspace.deleting && <p className="workspace-delete-progress" role="status">{strings.workspaceDeletionInProgress}</p>}
        {error && <div className="inline-error" role="alert">{error}</div>}
        <div className="form-actions">
          <Button type="button" variant="secondary" disabled={busy} onClick={close}>{strings.cancel}</Button>
          <Button disabled={busy || workspace.deleting || !name.trim() || name.trim() === workspace.name}>
            {busy ? strings.saving : strings.saveWorkspaceChanges}
          </Button>
        </div>
        <section className="workspace-danger-zone">
          <div>
            <strong>{strings.deleteWorkspace}</strong>
            <p>{workspace.deleting ? strings.workspaceDeletionInProgress : strings.deleteWorkspaceWarning.replace('{name}', workspace.name)}</p>
          </div>
          <Button type="button" variant="danger" size="small" disabled={busy} onClick={() => { setError(''); setConfirmingDelete(true) }}>
            {workspace.deleting ? strings.continueWorkspaceDeletion : strings.deleteWorkspace}
          </Button>
        </section>
      </form>
    </Modal>
  )
}
