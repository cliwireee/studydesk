'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  function validatePassword(p: string) {
    if (p.length < 8) return 'Password must be at least 8 characters.'
    if (!/[A-Z]/.test(p)) return 'Password must contain at least one uppercase letter.'
    if (!/[0-9]/.test(p)) return 'Password must contain at least one number.'
    return null
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const pwErr = validatePassword(password)
    if (pwErr) { setError(pwErr); return }
    if (password !== confirm) { setError("Passwords don't match."); return }
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) setError(error.message)
    else {
      // redirect straight to login — email confirm disabled in Supabase
      router.push('/auth/login')
    }
    setLoading(false)
  }

  if (done) return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{background:'var(--bg)'}}>
      <div className="text-center max-w-sm">
        <div className="text-5xl mb-4">📬</div>
        <h2 className="text-xl font-bold mb-2">Check your email</h2>
        <p className="text-sm" style={{color:'var(--text-muted)'}}>We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account.</p>
      </div>
    </main>
  )

  return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{background:'var(--bg)'}}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">📚</div>
          <h1 className="text-2xl font-extrabold tracking-tight">Create account</h1>
          <p className="text-sm mt-1" style={{color:'var(--text-muted)'}}>Start practising smarter</p>
        </div>
        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{color:'var(--text-muted)'}}>Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text)'}}
              placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{color:'var(--text-muted)'}}>Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text)'}}
              placeholder="Min 8 chars, 1 uppercase, 1 number" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{color:'var(--text-muted)'}}>Confirm Password</label>
            <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text)'}}
              placeholder="••••••••" />
          </div>
          {error && <p className="text-xs px-3 py-2 rounded-lg" style={{background:'rgba(248,113,113,0.1)',color:'#f87171'}}>{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-all disabled:opacity-50"
            style={{background:'var(--accent)'}}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-xs mt-6" style={{color:'var(--text-muted)'}}>
          Already have an account? <Link href="/auth/login" className="font-semibold" style={{color:'var(--accent)'}}>Sign in</Link>
        </p>
      </div>
    </main>
  )
}
