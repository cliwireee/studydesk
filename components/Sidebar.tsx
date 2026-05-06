'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

const nav = [
  { href: '/dashboard', icon: '🏠', label: 'Home' },
  { href: '/dashboard/practice', icon: '💬', label: 'Practice' },
  { href: '/dashboard/scores', icon: '📊', label: 'Scores' },
  { href: '/dashboard/upgrade', icon: '⚡', label: 'Upgrade' },
]

const resources = [
  { label: 'SaveMyExams', href: 'https://www.savemyexams.com', icon: '📘' },
  { label: 'PMT', href: 'https://www.physicsandmathstutor.com', icon: '🔭' },
  { label: 'Seneca', href: 'https://senecalearning.com', icon: '🧠' },
  { label: 'BBC Bitesize', href: 'https://www.bbc.co.uk/bitesize', icon: '🎓' },
]

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <aside className="w-52 flex flex-col border-r shrink-0" style={{background:'var(--surface)',borderColor:'var(--border)'}}>
      <div className="flex items-center gap-2.5 px-4 py-4 border-b" style={{borderColor:'var(--border)'}}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold" style={{background:'var(--accent)'}}>📚</div>
        <div>
          <div className="font-bold text-sm leading-none">StudyDesk</div>
          <div className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>Past Papers</div>
        </div>
      </div>

      <nav className="flex-1 py-3 px-2 space-y-0.5">
        {nav.map(item => (
          <Link key={item.href} href={item.href}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${pathname === item.href ? 'text-purple-400' : 'hover:text-white'}`}
            style={pathname === item.href ? {background:'rgba(124,106,247,0.15)',color:'#a78bfa'} : {color:'var(--text-muted)'}}>
            <span>{item.icon}</span>{item.label}
          </Link>
        ))}
      </nav>

      <div className="px-2 py-3 border-t" style={{borderColor:'var(--border)'}}>
        <div className="text-xs font-bold px-3 mb-2 uppercase tracking-wider" style={{color:'var(--text-muted)'}}>Study Resources</div>
        {resources.map(r => (
          <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all hover:text-white"
            style={{color:'var(--text-muted)'}}>
            <span>{r.icon}</span>{r.label}
            <span className="ml-auto text-xs opacity-40">↗</span>
          </a>
        ))}
      </div>

      <div className="px-4 py-3 border-t" style={{borderColor:'var(--border)'}}>
        <div className="text-xs truncate mb-2" style={{color:'var(--text-muted)'}}>{user.email}</div>
        <button onClick={signOut} className="text-xs font-semibold transition-all hover:text-red-400" style={{color:'var(--text-muted)'}}>Sign out</button>
      </div>
    </aside>
  )
}
