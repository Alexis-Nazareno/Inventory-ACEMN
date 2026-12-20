import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { addDays, addMonths, format, isSameDay, isSameMonth, isValid, parseISO, startOfMonth, startOfWeek } from 'date-fns'
import { createPortal } from 'react-dom'
import { cva } from 'class-variance-authority'
import { AlertCircle, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, PackageOpen, X } from 'lucide-react'
import { strings } from '../i18n/strings'
import { cn } from '../lib/utils'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger' | 'unstyled'
  size?: 'normal' | 'small' | 'icon'
}

const buttonVariants = cva('', {
  variants: {
    variant: {
      primary: '',
      secondary: 'button-secondary',
      quiet: 'button-quiet',
      danger: 'button-danger',
      unstyled: '',
    },
    size: {
      normal: '',
      small: 'button-small',
      icon: 'button-icon',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'normal',
  },
})

export function Button({ className, variant = 'primary', size = 'normal', ...props }: ButtonProps) {
  return (
    <button
      className={cn(variant === 'unstyled' ? 'button-reset' : 'button', buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn('form-control input', className)} {...props} />,
)
Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn('form-control textarea', className)} {...props} />,
)
Textarea.displayName = 'Textarea'

export type SelectOption = { value: string; label: string }

export function Select({
  value,
  onValueChange,
  options,
  placeholder,
  className,
  disabled,
  'aria-label': ariaLabel,
}: {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  className?: string
  disabled?: boolean
  'aria-label'?: string
}) {
  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger className={cn('form-control select-trigger', className)} aria-label={ariaLabel}>
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon><ChevronDown size={16} /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content className="select-content" position="popper" sideOffset={5}>
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item className="select-item" key={option.value} value={option.value}>
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator><Check size={15} /></SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

function dateToValue(date: Date) {
  return format(date, 'yyyy-MM-dd')
}

function getValidDate(value: string) {
  if (!value) return null
  const date = parseISO(value)
  return isValid(date) ? date : null
}

function getDatePickerPosition(anchor: DOMRect) {
  const width = Math.min(320, window.innerWidth - 24)
  const height = 352
  const left = Math.max(12, Math.min(anchor.left, window.innerWidth - width - 12))
  const top = window.innerHeight - anchor.bottom >= height + 12 || anchor.top < height + 12
    ? anchor.bottom + 8
    : anchor.top - height - 8

  return { left, top: Math.max(12, top) }
}

export function DatePicker({ value, onChange, placeholder = strings.selectDate, disabled }: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
}) {
  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const selectedDate = getValidDate(value)
  const [open, setOpen] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(selectedDate ?? new Date()))
  const [position, setPosition] = useState({ left: 12, top: 12 })
  const calendarStart = startOfWeek(startOfMonth(visibleMonth))
  const calendarDays = Array.from({ length: 42 }, (_, index) => addDays(calendarStart, index))

  useEffect(() => {
    if (selectedDate) setVisibleMonth(startOfMonth(selectedDate))
  }, [value])

  useEffect(() => {
    if (!open) return

    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target as Node
      if (!pickerRef.current?.contains(target) && !popoverRef.current?.contains(target)) setOpen(false)
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }

    function reposition() {
      const anchor = triggerRef.current?.getBoundingClientRect()
      if (anchor) setPosition(getDatePickerPosition(anchor))
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    reposition()
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [open])

  function toggleCalendar() {
    if (disabled) return
    const anchor = triggerRef.current?.getBoundingClientRect()
    if (anchor) setPosition(getDatePickerPosition(anchor))
    setOpen((current) => !current)
  }

  function selectDate(date: Date) {
    onChange(dateToValue(date))
    setVisibleMonth(startOfMonth(date))
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div className="date-picker" ref={pickerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="form-control date-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={disabled}
        onClick={toggleCalendar}
      >
        <span className={cn(!selectedDate && 'date-picker-placeholder')}>
          {selectedDate ? format(selectedDate, 'MMM d, yyyy') : placeholder}
        </span>
        <CalendarDays size={17} aria-hidden="true" />
      </button>
      {open && createPortal(
        <div
          ref={popoverRef}
          id={id}
          className="date-picker-popover"
          role="dialog"
          aria-label={strings.expiryDate}
          style={{ left: position.left, top: position.top }}
        >
          <div className="date-picker-header">
            <button type="button" className="date-picker-nav" aria-label={strings.previousMonth} onClick={() => setVisibleMonth((month) => addMonths(month, -1))}>
              <ChevronLeft size={17} />
            </button>
            <strong>{format(visibleMonth, 'MMMM yyyy')}</strong>
            <button type="button" className="date-picker-nav" aria-label={strings.nextMonth} onClick={() => setVisibleMonth((month) => addMonths(month, 1))}>
              <ChevronRight size={17} />
            </button>
          </div>
          <div className="date-picker-weekdays" aria-hidden="true">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
          </div>
          <div className="date-picker-grid" role="grid" aria-label={format(visibleMonth, 'MMMM yyyy')}>
            {calendarDays.map((date) => {
              const isSelected = selectedDate ? isSameDay(date, selectedDate) : false
              return (
                <button
                  key={dateToValue(date)}
                  type="button"
                  className={cn(
                    'date-picker-day',
                    !isSameMonth(date, visibleMonth) && 'outside-month',
                    isSameDay(date, new Date()) && 'today',
                    isSelected && 'selected',
                  )}
                  role="gridcell"
                  aria-label={format(date, 'EEEE, MMMM d, yyyy')}
                  aria-pressed={isSelected}
                  onClick={() => selectDate(date)}
                >
                  {format(date, 'd')}
                </button>
              )
            })}
          </div>
          <div className="date-picker-footer">
            <button type="button" className="date-picker-text-button" onClick={() => { onChange(''); setOpen(false); triggerRef.current?.focus() }}>
              {strings.clearDate}
            </button>
            <button type="button" className="date-picker-text-button" onClick={() => selectDate(new Date())}>
              {strings.today}
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}

export function Modal({ title, children, onClose, size = 'default' }: {
  title: string
  children: ReactNode
  onClose: () => void
  size?: 'default' | 'wide'
}) {
  const titleId = useId()
  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className={cn('modal-card', size === 'wide' && 'modal-card-wide')} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-heading">
          <h2 id={titleId}>{title}</h2>
          <Button type="button" variant="unstyled" size="icon" className="icon-button" aria-label={strings.close} onClick={onClose}><X size={18} /></Button>
        </div>
        {children}
      </section>
    </div>
  )
}

export function EmptyState({ title, detail, action, icon }: { title: string; detail: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon ?? <PackageOpen size={22} />}</span>
      <h3>{title}</h3>
      <p>{detail}</p>
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="error-state" role="alert">
      <AlertCircle size={19} />
      <span>{message}</span>
      {onRetry && <Button type="button" variant="quiet" size="small" onClick={onRetry}>{strings.tryAgain}</Button>}
    </div>
  )
}

export function PageHeading({ eyebrow, title, detail, action }: {
  eyebrow?: string
  title: string
  detail: string
  action?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{detail}</p>
      </div>
      {action}
    </div>
  )
}

export function Field({ label, children, hint, error }: { label: string; children: ReactNode; hint?: string; error?: string }) {
  return (
    <label className={cn('field', error && 'field-invalid')}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  )
}
