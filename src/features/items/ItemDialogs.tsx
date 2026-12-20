import { useState, type FormEvent } from 'react'
import type { InventoryItem, MovementType } from '../../types'
import { strings } from '../../i18n/strings'
import { Button, DatePicker, Field, Input, Modal, Select, Textarea } from '../../components/ui'

type ItemFormValues = {
  name: string
  category: string
  location: string
  quantity: number
  unit: string
  unitPrice: number
  minStock: number
  expiryDate: string
  notes: string
}

const blankItem: ItemFormValues = {
  name: '',
  category: strings.categories[0],
  location: '',
  quantity: 0,
  unit: strings.units[0],
  unitPrice: 0,
  minStock: 1,
  expiryDate: '',
  notes: '',
}

export function ItemDialog({ item, categories, onClose, onSave }: {
  item?: InventoryItem
  categories: readonly string[]
  onClose: () => void
  onSave: (value: ItemFormValues) => Promise<void>
}) {
  const [values, setValues] = useState({
    ...blankItem,
    category: categories[0] ?? blankItem.category,
    ...(item ?? {}),
    expiryDate: item?.expiryDate ?? '',
    notes: item?.notes ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function set<K extends keyof ItemFormValues>(key: K, value: ItemFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave({
        ...values,
        name: values.name.trim(),
        location: values.location.trim(),
        notes: values.notes.trim(),
      })
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : strings.unknownItemError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={item ? strings.itemSaveEditTitle : strings.addItem} onClose={onClose} size="wide">
      <form className="form-stack item-form" onSubmit={(event) => void submit(event)}>
        <section className="form-section">
          <div className="form-section-heading"><h3>{strings.basicInfo}</h3><p>{strings.itemBasicInfoDetail}</p></div>
          <div className="form-grid">
            <Field label={strings.itemName}>
              <Input required autoFocus maxLength={100} value={values.name} onChange={(event) => set('name', event.target.value)} placeholder={strings.itemPlaceholder} />
            </Field>
            <Field label={strings.category}>
              <Select value={values.category} onValueChange={(value) => set('category', value)} options={Array.from(new Set([...categories, values.category])).map((category) => ({ value: category, label: category }))} />
            </Field>
            <Field label={strings.location}>
              <Input maxLength={80} value={values.location} onChange={(event) => set('location', event.target.value)} placeholder={strings.locationPlaceholder} />
            </Field>
          </div>
        </section>
        <section className="form-section">
          <div className="form-section-heading"><h3>{strings.stockAndPrice}</h3><p>{strings.itemStockPriceDetail}</p></div>
          <div className="form-grid">
            <Field label={strings.quantity} hint={item ? strings.useMovementToChangeQuantity : undefined}>
              <Input required type="number" min="0" step="any" value={values.quantity} onChange={(event) => set('quantity', Number(event.target.value))} disabled={Boolean(item)} />
            </Field>
            <Field label={strings.unit}>
              <Select value={values.unit} onValueChange={(value) => set('unit', value)} options={strings.units.map((unit) => ({ value: unit, label: unit }))} />
            </Field>
            <Field label={strings.unitPrice}>
              <span className="currency-input"><span aria-hidden="true">₱</span><Input required type="number" min="0" step="0.01" value={values.unitPrice} onChange={(event) => set('unitPrice', Number(event.target.value))} /></span>
            </Field>
            <Field label={strings.minStock}>
              <Input required type="number" min="0" step="any" value={values.minStock} onChange={(event) => set('minStock', Number(event.target.value))} />
            </Field>
          </div>
        </section>
        <section className="form-section">
          <div className="form-section-heading"><h3>{strings.datesAndNotes}</h3><p>{strings.itemDatesNotesDetail}</p></div>
          <div className="form-grid">
            <Field label={strings.expiryDate}>
              <DatePicker value={values.expiryDate} onChange={(value) => set('expiryDate', value)} />
            </Field>
            <Field label={strings.notes}>
              <Textarea rows={4} maxLength={500} value={values.notes} onChange={(event) => set('notes', event.target.value)} placeholder={strings.itemNotesPlaceholder} />
            </Field>
          </div>
        </section>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <div className="form-actions form-actions-sticky"><Button type="button" variant="secondary" onClick={onClose}>{strings.cancel}</Button><Button disabled={busy}>{busy ? strings.saving : strings.saveItem}</Button></div>
      </form>
    </Modal>
  )
}

export function MovementDialog({ item, onClose, onSave }: {
  item: InventoryItem
  onClose: () => void
  onSave: (type: MovementType, amount: number, price: number, note: string) => Promise<void>
}) {
  const [type, setType] = useState<MovementType>('in')
  const [amount, setAmount] = useState(1)
  const [price, setPrice] = useState(item.unitPrice)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave(type, amount, price, note)
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : strings.unknownMovementError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={`${strings.movement} · ${item.name}`} onClose={onClose}>
      <form className="form-stack" onSubmit={(event) => void submit(event)}>
        <div className="stock-current"><span>{strings.currentStock}</span><strong>{item.quantity} <small>{item.unit}</small></strong></div>
        <Field label={strings.movementType}>
          <Select value={type} onValueChange={(value) => setType(value as MovementType)} options={[
            { value: 'in', label: strings.stockIn },
            { value: 'out', label: strings.stockOut },
            { value: 'adjust', label: strings.adjust },
          ]} />
        </Field>
        <Field label={type === 'adjust' ? 'New total quantity' : strings.amount}>
          <Input required type="number" min={type === 'adjust' ? '0' : '0.01'} step="any" value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
        </Field>
        {type === 'in' && <Field label={strings.unitPrice}><span className="currency-input"><span aria-hidden="true">₱</span><Input required type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(Number(event.target.value))} /></span></Field>}
        <Field label={strings.note}><Input maxLength={160} value={note} onChange={(event) => setNote(event.target.value)} placeholder={strings.optional} /></Field>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <div className="form-actions"><Button type="button" variant="secondary" onClick={onClose}>{strings.cancel}</Button><Button disabled={busy}>{busy ? strings.saving : strings.saveMovement}</Button></div>
      </form>
    </Modal>
  )
}
