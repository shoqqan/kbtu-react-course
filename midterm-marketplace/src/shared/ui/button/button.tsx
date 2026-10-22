import type { ButtonHTMLAttributes, ComponentPropsWithRef } from 'react'
import { createLink, type LinkComponent } from '@tanstack/react-router'
import styles from './button.module.css'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'md' | 'sm' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

function classes(variant: Variant, size: Size, className?: string) {
  return [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ')
}

export function Button({ variant = 'secondary', size = 'md', className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={classes(variant, size, className)} {...rest} />
}

interface ButtonAnchorProps extends ComponentPropsWithRef<'a'> {
  variant?: Variant
  size?: Size
}

function ButtonAnchor({ variant = 'secondary', size = 'md', className, ...rest }: ButtonAnchorProps) {
  return <a className={classes(variant, size, className)} {...rest} />
}

const RouterButtonAnchor = createLink(ButtonAnchor)

/** A router link that looks like a button: <ButtonLink to="/cart" variant="primary">. */
export const ButtonLink: LinkComponent<typeof ButtonAnchor> = (props) => <RouterButtonAnchor {...props} />
