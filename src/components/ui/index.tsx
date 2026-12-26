/** Buttons, form fields and dialog. Visual styles are the classes in globals.css. */
import { Eye, EyeOff, LoaderCircle, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react'
import { cx } from '../../lib/utils'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'destructive'
  loading?: boolean
}

export function Button({ variant = 'primary', loading, disabled, className, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={cx('btn', `btn-${variant}`, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children}
      {error
        ? <p id={`${id}-note`} role="alert" className="text-sm text-error">{error}</p>
        : hint && <p id={`${id}-note`} className="text-xs text-muted">{hint}</p>}
    </div>
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; ref?: Ref<HTMLInputElement> }

export function TextInput({ label, error, hint, className, type = 'text', ...props }: InputProps) {
  const id = useId()
  const [shown, setShown] = useState(false)
  const password = type === 'password'
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input id={id} type={password && shown ? 'text' : type} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} className={cx('input', password && 'pr-11', className)} {...props} />
        {password && (
          <button type="button" onClick={() => setShown(!shown)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted" aria-label={shown ? 'Hide password' : 'Show password'}>
            {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
    </Field>
  )
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; ref?: Ref<HTMLSelectElement> }

export function Select({ label, error, children, ...props }: SelectProps) {
  const id = useId()
  return (
    <Field id={id} label={label} error={error}>
      <select id={id} className="input" aria-invalid={!!error} aria-describedby={error ? `${id}-note` : undefined} {...props}>{children}</select>
    </Field>
  )
}

export function Dialog({ open, onClose, title, children, locked }: { open: boolean; onClose: () => void; title: string; children: ReactNode; locked?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog?.open) dialog?.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])
  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClose={onClose} onCancel={(e) => { if (locked) e.preventDefault() }}>
      {open && (
        <div className="space-y-5 p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-xl font-bold">{title}</h2>
            <button type="button" className="btn btn-ghost size-11 px-0" onClick={onClose} disabled={locked} aria-label="Close"><X className="size-5" /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
