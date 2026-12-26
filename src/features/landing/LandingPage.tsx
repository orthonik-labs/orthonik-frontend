import { ArrowRight, KeyRound, ListChecks, Menu, Play, Repeat2, ShieldCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Logo } from '../../components/layout/Brand'
import { Button, Dialog } from '../../components/ui'
import { useAuth } from '../auth/AuthProvider'
import { DashboardPreview } from './DashboardPreview'
import { FeatureCards } from './FeatureCards'

const LINKS = [['Features', 'features'], ['Security', 'security'], ['Product', 'product'], ['About', 'about']] as const

const STEPS = [
  ['Create your account', 'Register with your name, email and a password.', 'bg-mint'],
  ['Set up your wallet', 'Open a BDT or USD wallet. One per currency.', 'bg-lavender'],
  ['Manage and move your money', 'Top up, withdraw and send, using simulated providers.', 'bg-peach'],
] as const

// Each item is a capability listed in the backend README.
const SECURITY = [
  [KeyRound, 'Short-lived sessions', 'Access tokens expire quickly. Refresh tokens sit in an HttpOnly cookie and rotate on every use.'],
  [Repeat2, 'No double payments', 'Every money-moving request carries an idempotency key, so a retry runs only once.'],
  [ListChecks, 'Limits', 'Each transaction type has a per-transaction and a daily limit for each currency.'],
  [ShieldCheck, 'Append-only ledger', 'Every movement is recorded as a balanced debit and credit that is never edited.'],
] as const

const DEMO = [
  ['1. See your wallets', 'The dashboard shows each currency balance separately, with recent activity.'],
  ['2. Move demo money', 'Top up, withdraw or send. You review the details before anything is submitted.'],
  ['3. Keep track', 'Filter your history, check daily limits and download a sample statement.'],
] as const

function DemoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0)
  const close = () => { setStep(0); onClose() }
  const [title, text] = DEMO[step]!
  return (
    <Dialog open={open} onClose={close} title="Orthonik in three steps">
      <div className="rounded-card bg-mint-soft p-5" aria-live="polite"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm">{text}</p></div>
      <div className="flex justify-between gap-3">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        {step < DEMO.length - 1
          ? <Button onClick={() => setStep(step + 1)}>Next</Button>
          : <Link to="/login" className="btn btn-primary">Open the demo</Link>}
      </div>
    </Dialog>
  )
}

export function LandingPage() {
  const { user } = useAuth()
  const { hash } = useLocation()
  const [menu, setMenu] = useState(false)
  const [demo, setDemo] = useState(false)

  useEffect(() => {
    document.title = 'Orthonik — Your money, in your control'
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  const navLinks = LINKS.map(([label, id]) => <Link key={id} to={`/#${id}`} onClick={() => setMenu(false)} className="py-2 text-sm font-medium hover:text-mint">{label}</Link>)

  return (
    <div className="bg-ivory">
      <div className="on-dark overflow-hidden bg-deep text-white">
        <header className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex h-20 items-center justify-between gap-4 border-b border-forest">
            <Link to="/"><Logo /></Link>
            <nav aria-label="Site" className="hidden gap-10 md:flex">{navLinks}</nav>
            <div className="flex items-center gap-2">
              <Link to={user ? '/dashboard' : '/login'} className="hidden px-3 py-2 text-sm font-medium hover:text-mint sm:block">{user ? 'Dashboard' : 'Login'}</Link>
              <Link to="/register" className="btn btn-secondary">Get Started <ArrowRight className="size-4" aria-hidden /></Link>
              <button type="button" className="grid size-11 place-items-center md:hidden" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
            </div>
          </div>
          {menu && <nav aria-label="Site menu" className="flex flex-col py-3 md:hidden">{navLinks}<Link to="/login" className="py-2 text-sm font-medium">Login</Link></nav>}
        </header>

        <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
          <section className="grid items-center gap-12 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-input border border-forest bg-dark px-3 py-1.5 text-xs font-medium"><span className="size-2 rounded-full bg-mint" />Portfolio project · simulated money</p>
              <h1 className="mt-6 text-5xl leading-[1.05] font-extrabold sm:text-7xl">Your Money.<br /><span className="text-mint">In Your Control.</span></h1>
              <p className="mt-6 max-w-lg text-lg">Send, receive, and manage your money with Orthonik — a secure, fast, and beautifully designed wallet platform.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/register" className="btn btn-secondary">Create Free Account <ArrowRight className="size-4" aria-hidden /></Link>
                <button type="button" onClick={() => setDemo(true)} className="btn hover:bg-dark"><span className="grid size-8 place-items-center rounded-full border border-white"><Play className="size-3" aria-hidden /></span>Watch Demo</button>
              </div>
            </div>
            <div className="relative px-2 py-8">
              <div className="absolute top-0 left-[14%] h-40 w-40 rounded-tl-full bg-mint" aria-hidden />
              <div className="absolute top-2 right-4 size-32 rounded-full bg-peach" aria-hidden />
              <div className="absolute bottom-0 left-0 h-28 w-28 rounded-tl-full bg-sage" aria-hidden />
              <div className="absolute right-0 bottom-4 h-28 w-20 bg-lavender" aria-hidden />
              <div className="absolute -top-2 right-0 size-4 rotate-45 bg-cyan" aria-hidden />
              <DashboardPreview className="relative lg:rotate-3" />
            </div>
          </section>
          <section id="features" aria-label="Features" className="scroll-mt-6"><FeatureCards /></section>
        </main>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
        <h2 className="text-4xl font-extrabold">How It Works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map(([title, text, color], i) => (
            <li key={title} className={`rounded-feature p-7 ${color}`}>
              <span className="money text-4xl font-semibold">0{i + 1}</span>
              <h3 className="mt-10 text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="security" className="bg-mint-soft">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-4xl font-extrabold">Built to stay correct</h2>
            <p className="mt-4 text-sm">How the Orthonik backend protects each movement. This is a portfolio project and holds no banking certification.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {SECURITY.map(([Icon, title, text]) => (
              <li key={title} className="card"><Icon className="size-6 text-forest" aria-hidden /><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-sm text-muted">{text}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section id="product" className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-8 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl font-extrabold">Everything in one view</h2>
          <p className="mt-4 max-w-md">Balances by currency, recent movements and what is left of today’s limit. Currencies are never added together.</p>
          <Link to="/login" className="btn btn-primary mt-8">Explore the dashboard <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <div className="rounded-feature bg-purple p-5 sm:p-10"><DashboardPreview /></div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
        <div className="on-dark relative overflow-hidden rounded-feature bg-dark px-6 py-16 text-white sm:px-14">
          <div className="absolute right-0 bottom-0 size-56 rounded-tl-full bg-forest" aria-hidden />
          <div className="relative max-w-xl">
            <h2 className="text-4xl font-extrabold">Start with your first wallet</h2>
            <p className="mt-4">Orthonik is a portfolio wallet application by Md. Sakib Hosen, with a Spring Boot and PostgreSQL backend. The payment provider and bank are simulated.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn btn-secondary">Create Free Account</Link>
              <a className="btn border-white hover:bg-forest" href="https://github.com/chatok-jnr" target="_blank" rel="noreferrer">View on GitHub</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="on-dark bg-deep text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Logo />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">{navLinks}<Link to="/login" className="py-2 text-sm font-medium">Login</Link><Link to="/register" className="py-2 text-sm font-medium">Register</Link></nav>
          <p className="text-xs text-sage">© {new Date().getFullYear()} Orthonik. Portfolio project.</p>
        </div>
      </footer>
      <DemoDialog open={demo} onClose={() => setDemo(false)} />
    </div>
  )
}
