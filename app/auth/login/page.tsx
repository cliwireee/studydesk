'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (attempts >= 5) { setError('Too many attempts. Please wait a few minutes.'); return }
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setAttempts(a => a + 1)
      setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{background:'var(--bg)'}}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">📚</div>
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="text-sm mt-1" style={{color:'var(--text-muted)'}}>Sign in to StudyDesk</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{color:'var(--text-muted)'}}>Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text)'}}
              placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{color:'var(--text-muted)'}}>Password</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
              style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text)'}}
              placeholder="••••••••" />
          </div>
          {error && <p className="text-xs px-3 py-2 rounded-lg" style={{background:'rgba(248,113,113,0.1)',color:'#f87171'}}>{error}</p>}
          {attempts >= 3 && attempts < 5 && (
            <p className="text-xs" style={{color:'var(--text-muted)'}}>⚠️ {5 - attempts} attempt{5 - attempts !== 1 ? 's' : ''} remaining before lockout.</p>
          )}
          <button type="submit" disabled={loading || attempts >= 5}
            className="w-full py-2.5 rounded-lg font-semibold text-sm text-white transition-all disabled:opacity-50"
            style={{background:'var(--accent)'}}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="text-center text-xs mt-6" style={{color:'var(--text-muted)'}}>
          No account? <Link href="/auth/signup" className="font-semibold" style={{color:'var(--accent)'}}>Sign up free</Link>
        </p>
      </div>
    </main>
  )
}
