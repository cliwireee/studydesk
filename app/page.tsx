import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4" style={{background:'var(--bg)'}}>
      <div className="text-center max-w-xl">
        <div className="text-5xl mb-4">📚</div>
        <h1 className="text-4xl font-extrabold mb-3 tracking-tight" style={{color:'var(--text)'}}>StudyDesk</h1>
        <p className="text-lg mb-8" style={{color:'var(--text-muted)'}}>Practice past papers with real AI feedback. Track your scores. Ace your exams.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/auth/signup" className="px-6 py-3 rounded-lg font-semibold text-white text-sm transition-all hover:opacity-90" style={{background:'var(--accent)'}}>
            Get Started Free
          </Link>
          <Link href="/auth/login" className="px-6 py-3 rounded-lg font-semibold text-sm border transition-all hover:border-purple-500" style={{borderColor:'var(--border)',color:'var(--text-muted)'}}>
            Sign In
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-3 gap-4 text-center">
          {[
            { icon: '🤖', title: 'AI Grading', desc: 'Instant feedback on every answer' },
            { icon: '📁', title: 'Organised', desc: 'Folders for every subject' },
            { icon: '📊', title: 'Track Progress', desc: 'Score history & analytics' },
          ].map(f => (
            <div key={f.title} className="p-4 rounded-xl border" style={{background:'var(--surface)',borderColor:'var(--border)'}}>
              <div className="text-2xl mb-2">{f.icon}</div>
              <div className="font-semibold text-sm mb-1" style={{color:'var(--text)'}}>{f.title}</div>
              <div className="text-xs" style={{color:'var(--text-muted)'}}>{f.desc}</div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs" style={{color:'var(--text-muted)'}}>Free tier: 10 AI grades/day. Upgrade for unlimited.</p>
      </div>
    </main>
  )
}
