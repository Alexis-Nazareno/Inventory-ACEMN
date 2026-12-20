import { useState } from 'react'
import { Building2, BriefcaseBusiness, House, School } from 'lucide-react'
import type { WorkspaceType } from '../../types'
import { strings } from '../../i18n/strings'
import { Button, Field, Input, Modal } from '../../components/ui'

const workspaceOptions: { type: WorkspaceType; label: string; icon: typeof House }[] = [
  { type: 'home', label: strings.home, icon: House },
  { type: 'school', label: strings.school, icon: School },
  { type: 'office', label: strings.office, icon: Building2 },
  { type: 'business', label: strings.business, icon: BriefcaseBusiness },
]

export function WorkspaceDialog({ onClose, onCreate }: {
  onClose: () => void
  onCreate: (name: string, type: WorkspaceType) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [type, setType] = useState<WorkspaceType>('home')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onCreate(name, type)
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : strings.unknownWorkspaceError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={strings.newWorkspace} onClose={onClose}>
      <form className="form-stack" onSubmit={(event) => void submit(event)}>
        <Field label={strings.workspaceName}>
          <Input required autoFocus maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder={strings.workspacePlaceholder} />
        </Field>
        <Field label={strings.workspaceType}>
          <div className="type-options">
            {workspaceOptions.map(({ type: option, label, icon: Icon }) => (
              <Button type="button" variant="unstyled" key={option} className={`type-option ${type === option ? 'selected' : ''}`} aria-pressed={type === option} onClick={() => setType(option)}>
                <Icon size={17} /><span>{label}</span>
              </Button>
            ))}
          </div>
        </Field>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <div className="form-actions"><Button type="button" variant="secondary" onClick={onClose}>{strings.cancel}</Button><Button disabled={busy}>{busy ? strings.creating : strings.createWorkspace}</Button></div>
      </form>
    </Modal>
  )
}
