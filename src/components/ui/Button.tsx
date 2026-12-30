import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type Variant = 'primary' | 'gold' | 'outline' | 'secondary' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const variantClass: Record<Variant, string> = {
  primary: 'btn btn-primary',
  gold: 'btn btn-gold',
  outline: 'btn btn-outline',
  // `secondary` is the historical name for the outlined button; kept as an alias
  secondary: 'btn btn-outline',
  ghost: 'btn btn-ghost',
}

const sizeClass: Record<Size, string> = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
}

type CommonProps = { variant?: Variant; size?: Size; className?: string; children: ReactNode }

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${variantClass[variant]} ${sizeClass[size]} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: CommonProps & { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const cls = `${variantClass[variant]} ${sizeClass[size]} ${className}`
  const isExternal = /^(https?:|mailto:)/.test(to)
  if (isExternal) {
    return (
      <a href={to} className={cls} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={cls} {...rest}>
      {children}
    </Link>
  )
}
