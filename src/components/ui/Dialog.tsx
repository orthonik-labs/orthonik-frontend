import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  /** Blocks Escape and the close button while a request is in flight. */
  busy?: boolean;
  children: ReactNode;
}

/** Native modal dialog: focus trapping and restore come from the browser. */
export function Dialog({ open, title, onClose, busy, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const node = ref.current;
    if (open && node && !node.open) node.showModal();
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="panel m-auto max-h-[90dvh] w-[min(28rem,calc(100vw-2rem))] p-6 text-ink"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClose={onClose}
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
        <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-sage disabled:opacity-40">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}
