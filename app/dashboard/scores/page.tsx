import { createClient } from '@/lib/supabase/server'

export default async function ScoresPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: sessions } = await supabase.from('sessions').select('*').eq('user_id', user!.id).order('created_at', { ascending: false })

  const avg = sessions?.length ? Math.round(sessions.reduce((s: number, r: any) => s + r.score, 0) / sessions.length) : 0

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-7 pt-6 pb-0">
        <h1 className="text-xl font-extrabold tracking-tight">Performance</h1>
        <p className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>Track your progress across all papers</p>
      </div>
      <div className="px-7 py-5">
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Papers Done', value: sessions?.length ?? 0, color: 'var(--accent)' },
            { label: 'Average Score', value: `${avg}%`, color: '#4ade80' },
            { label: 'Best Score', value: sessions?.length ? `${Math.max(...sessions.map((s: any) => s.score))}%` : '-', color: '#fbbf24' },
            { label: 'Total Sessions', value: sessions?.length ?? 0, color: 'var(--text)' },
          ].map(s => (
            <div key={s.label} className="p-4 rounded-xl border" style={{background:'var(--surface2)',borderColor:'var(--border)'}}>
              <div className="text-xs font-semibold uppercase tracking-wide mb-1" style={{color:'var(--text-muted)'}}>{s.label}</div>
              <div className="text-3xl font-extrabold tracking-tight" style={{color:s.color}}>{s.value}</div>
            </div>
          ))}
        </div>

        <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{color:'var(--text-muted)'}}>Session History</div>
        {(!sessions || sessions.length === 0) ? (
          <div className="text-center py-12" style={{color:'var(--text-muted)'}}>
            <div className="text-4xl mb-3 opacity-40">📊</div>
            <div className="text-sm font-semibold">No sessions yet</div>
            <div className="text-xs mt-1">Complete a practice session to see your stats</div>
          </div>
        ) : (
          <div className="rounded-xl border overflow-hidden" style={{borderColor:'var(--border)'}}>
            <table className="w-full">
              <thead>
                <tr style={{background:'var(--surface2)'}}>
                  {['Paper','Score','Performance','Date'].map(h => (
                    <th key={h} className="text-left text-xs font-bold uppercase tracking-wide px-4 py-3" style={{color:'var(--text-muted)'}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sessions.map((s: any) => (
                  <tr key={s.id} className="border-t hover:bg-white/5 transition-colors" style={{borderColor:'var(--border)'}}>
                    <td className="px-4 py-3 text-sm font-semibold">{s.paper_name}</td>
                    <td className="px-4 py-3 text-sm font-bold" style={{color: s.score >= 80 ? '#4ade80' : s.score >= 60 ? '#fbbf24' : '#f87171'}}>{s.score}%</td>
                    <td className="px-4 py-3">
                      <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{background:'var(--border)'}}>
                        <div className="h-full rounded-full" style={{width:`${s.score}%`,background: s.score >= 80 ? '#4ade80' : s.score >= 60 ? '#fbbf24' : '#f87171'}} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{color:'var(--text-muted)'}}>{new Date(s.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
