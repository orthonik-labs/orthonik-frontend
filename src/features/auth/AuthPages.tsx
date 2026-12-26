import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'
import { AlertBanner } from '../../components/feedback'
import { BankArt, DemoNotice, Logo } from '../../components/layout/Brand'
import { Button, TextInput } from '../../components/ui'
import { errorMessage } from '../../lib/errors'
import { services, isMock } from '../../services'
import { DEMO_LOGIN } from '../../services/mock/db'
import { useAuth } from './AuthProvider'

function AuthLayout({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  useEffect(() => { document.title = `${title} · Orthonik` }, [title])
  if (user) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/dashboard'} replace />
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="on-dark relative hidden flex-col justify-between overflow-hidden bg-deep p-12 text-white lg:flex">
        <Link to="/"><Logo /></Link>
        <p className="font-heading text-6xl leading-[1.05] font-extrabold">Your Money.<br /><span className="text-mint">In Your Control.</span></p>
        <BankArt className="w-full max-w-md self-end" />
      </aside>
      <div className="flex flex-col">
        {isMock && <DemoNotice />}
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 p-6">
          <Link to="/" className="lg:hidden"><Logo /></Link>
          <div>
            <h1 className="text-3xl font-extrabold">{title}</h1>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

export function LoginPage() {
  const { login } = useAuth()
  const form = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })
  const { errors, isSubmitting } = form.formState
  const submit = form.handleSubmit(async (values) => {
    try { await login(values) } catch (error) { form.setError('root', { message: errorMessage(error) }) }
  })
  return (
    <AuthLayout title="Welcome back" text="Log in to your Orthonik wallet.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.root && <AlertBanner tone="error">{errors.root.message}</AlertBanner>}
        <TextInput label="Email" type="email" autoComplete="email" error={errors.email?.message} {...form.register('email')} />
        <TextInput label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...form.register('password')} />
        <Button type="submit" className="w-full" loading={isSubmitting}>Log in</Button>
        {isMock && (
          <Button variant="secondary" className="w-full" disabled={isSubmitting} onClick={() => { form.reset(DEMO_LOGIN); void submit() }}>
            Use the demo account
          </Button>
        )}
      </form>
      <p className="text-sm">New to Orthonik? <Link to="/register" className="font-semibold text-forest underline">Create an account</Link></p>
    </AuthLayout>
  )
}

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your name').max(100, 'Name is too long'),
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters'),
  confirm: z.string(),
}).refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })

export function RegisterPage() {
  const navigate = useNavigate()
  const form = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema), defaultValues: { fullName: '', email: '', password: '', confirm: '' } })
  const { errors, isSubmitting } = form.formState
  const submit = form.handleSubmit(async ({ fullName, email, password }) => {
    try {
      await services.auth.register({ fullName, email, password })
      toast.success('Account created. You can log in now.')
      void navigate('/login')
    } catch (error) { form.setError('root', { message: errorMessage(error) }) }
  })
  return (
    <AuthLayout title="Create your account" text={isMock ? 'This is a demo: do not use a real password.' : 'Open your Orthonik wallet.'}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.root && <AlertBanner tone="error">{errors.root.message}</AlertBanner>}
        <TextInput label="Full name" autoComplete="name" error={errors.fullName?.message} {...form.register('fullName')} />
        <TextInput label="Email" type="email" autoComplete="email" error={errors.email?.message} {...form.register('email')} />
        <TextInput label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" error={errors.password?.message} {...form.register('password')} />
        <TextInput label="Confirm password" type="password" autoComplete="new-password" error={errors.confirm?.message} {...form.register('confirm')} />
        <Button type="submit" className="w-full" loading={isSubmitting}>Create account</Button>
      </form>
      <p className="text-sm">Already have an account? <Link to="/login" className="font-semibold text-forest underline">Log in</Link></p>
    </AuthLayout>
  )
}
