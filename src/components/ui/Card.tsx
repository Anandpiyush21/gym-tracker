import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Card({ children, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-(--color-border) bg-(--color-surface) ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
