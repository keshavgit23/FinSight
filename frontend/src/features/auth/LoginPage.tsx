import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { BrandMark } from '../../components/landing/BrandMark'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/useAuth'
import { ApiError } from '../../services/api'

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await login({ email: email.trim(), password })
      navigate('/dashboard', { replace: true })
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(caughtError.data.message || 'Unable to sign in')
      } else {
        setError('Unable to sign in. Check the API server and try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[1fr_1fr]">
      <section className="hidden border-r border-slate-200 bg-white p-12 lg:flex lg:flex-col lg:justify-between">
        <BrandMark showVersion />
        <div className="max-w-md">
          <p className="font-mono text-[10px] tracking-[0.14em] text-blue-800">
            TENANT-ISOLATED REPORTING
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-tight tracking-[-0.04em] text-slate-900">
            Financial reports, delivered without database bottlenecks.
          </h1>
          <div className="mt-7 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <ShieldCheck size={18} className="shrink-0 text-emerald-700" />
            <p className="text-sm leading-6 text-slate-600">
              JWT access, tenant memberships, role controls, and refresh-token sessions.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-900"
        >
          <ArrowLeft size={15} /> Back to FinSight
        </button>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandMark showVersion />
          </div>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="font-mono text-[10px] tracking-[0.12em] text-blue-800">SECURE WORKSPACE</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Sign in to reporting
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use your FinSight tenant account.
            </p>

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  placeholder="admin@example.com"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">Password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  placeholder="••••••••••••"
                />
              </label>

              {error && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
                  {error}
                </div>
              )}

              <Button type="submit" isLoading={submitting} className="w-full">
                Sign in <ArrowRight size={15} aria-hidden="true" />
              </Button>
            </form>

            <button
              type="button"
              onClick={() => navigate('/sandbox')}
              className="mt-5 text-xs font-medium text-slate-500 hover:text-blue-900"
            >
              Continue to the public simulated sandbox
            </button>
          </article>
        </div>
      </section>
    </main>
  )
}
