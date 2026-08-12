import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = original
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center">
      <div
        className="absolute inset-0 bg-black/60 animate-[fade-in_0.2s_ease-out]"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full md:max-w-md md:mx-4 max-h-[88vh] overflow-y-auto rounded-t-3xl md:rounded-3xl border border-(--color-border) bg-(--color-surface-2) pb-[env(safe-area-inset-bottom)] animate-[slide-up_0.28s_cubic-bezier(0.16,1,0.3,1)]"
      >
        <div className="sticky top-0 flex items-center justify-between px-5 pt-5 pb-3 bg-(--color-surface-2)">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="h-9 w-9 flex items-center justify-center rounded-full text-(--color-text-dim) hover:bg-(--color-surface-3)"
          >
            <X size={20} />
          </button>
        </div>
        <div className="px-5 pb-6">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
