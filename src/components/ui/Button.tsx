import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'md' | 'lg' | 'sm'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: Variant
  size?: Size
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-(--color-accent) text-white hover:bg-(--color-accent-hover) active:scale-[0.98]',
  secondary:
    'bg-(--color-surface-2) text-(--color-text) border border-(--color-border-strong) hover:bg-(--color-surface-3) active:scale-[0.98]',
  ghost: 'bg-transparent text-(--color-text-dim) hover:bg-(--color-surface-2) hover:text-(--color-text)',
  danger: 'bg-(--color-danger)/15 text-(--color-danger) hover:bg-(--color-danger)/25 active:scale-[0.98]',
}

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-lg min-h-9',
  md: 'px-4 py-2.5 text-sm rounded-xl min-h-11',
  lg: 'px-6 py-4 text-base rounded-2xl min-h-14',
}

export function Button({ children, variant = 'primary', size = 'md', className = '', ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all disabled:opacity-40 disabled:pointer-events-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
