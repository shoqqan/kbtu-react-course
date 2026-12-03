export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm extends LoginForm {
  name: string
  confirmPassword: string
}

export type Errors<T> = Partial<Record<keyof T, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD = 6

export const EMPTY_LOGIN: LoginForm = { email: '', password: '' }
export const EMPTY_REGISTER: RegisterForm = { name: '', email: '', password: '', confirmPassword: '' }

export function validateLogin(form: LoginForm): Errors<LoginForm> {
  const errors: Errors<LoginForm> = {}
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Enter a valid email.'
  if (form.password === '') errors.password = 'Enter your password.'
  return errors
}

export function validateRegister(form: RegisterForm): Errors<RegisterForm> {
  const errors: Errors<RegisterForm> = {}
  if (form.name.trim().length < 2) errors.name = 'At least 2 characters.'
  if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Enter a valid email.'
  if (form.password.length < MIN_PASSWORD) errors.password = `At least ${MIN_PASSWORD} characters.`
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords don’t match.'
  return errors
}
