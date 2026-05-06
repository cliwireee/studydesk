import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: folders } = await supabase.from('folders').select('*').eq('user_id', user!.id).order('created_at')
  const { data: papers } = await supabase.from('papers').select('*').eq('user_id', user!.id).order('created_at', { ascending: false })
  const { data: usage } = await supabase.from('usage').select('count').eq('user_id', user!.id).eq('date', new Date().toISOString().split('T')[0]).single()
  const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user!.id).single()

  const dailyLimit = profile?.plan === 'pro' ? Infinity : 10
  const usedToday = usage?.count ?? 0

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="flex items-center justify-between px-7 pt-6 pb-0">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">My Papers</h1>
          <p className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>Organise and manage your past papers</p>
        </div>
        <div className="flex gap-2">
          <form action="/api/folders" method="POST">
            <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold border transition-all hover:border-purple-500" style={{background:'var(--surface2)',borderColor:'var(--border)',color:'var(--text-muted)'}}>
              + New Folder
            </button>
          </form>
          <label className="px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer transition-all hover:opacity-90" style={{background:'var(--accent)'}}>
            ↑ Upload Paper
            <input type="file" className="hidden" accept=".pdf" onChange={() => {}} />
          </label>
        </div>
      </div>

      <div className="px-7 py-5">
        {/* Usage bar */}
        {profile?.plan !== 'pro' && (
          <div className="mb-5 p-4 rounded-xl border" style={{background:'var(--surface)',borderColor:'var(--border)'}}>
            <div className="flex justify-between text-xs mb-2">
              <span style={{color:'var(--text-muted)'}}>AI grades today</span>
              <span className="font-bold" style={{color: usedToday >= dailyLimit ? '#f87171' : 'var(--text)'}}>{usedToday} / {dailyLimit}</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{background:'var(--border)'}}>
              <div className="h-full rounded-full transition-all" style={{width:`${Math.min(100,(usedToday/dailyLimit)*100)}%`,background: usedToday >= dailyLimit ? '#f87171' : 'var(--accent)'}} />
            </div>
            {usedToday >= dailyLimit && (
              <p className="text-xs mt-2" style={{color:'#f87171'}}>Daily limit reached. <a href="/dashboard/upgrade" style={{color:'var(--accent)'}}>Upgrade for unlimited →</a></p>
            )}
          </div>
        )}

        {/* Folders */}
        <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{color:'var(--text-muted)'}}>Folders</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 mb-6">
          {(folders ?? []).map((f: any) => (
            <div key={f.id} className="p-4 rounded-xl border cursor-pointer transition-all hover:-translate-y-0.5 hover:border-purple-500 relative"
              style={{background:'var(--surface2)',borderColor:'var(--border)'}}>
              <div className="w-2 h-2 rounded-full absolute top-3 right-3" style={{background:f.color}} />
              <div className="text-2xl mb-2">{f.icon || '📁'}</div>
              <div className="font-semibold text-sm">{f.name}</div>
              <div className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>{(papers ?? []).filter((p: any) => p.folder_id === f.id).length} papers</div>
            </div>
          ))}
          <button className="p-4 rounded-xl border border-dashed flex flex-col items-center justify-center gap-1.5 transition-all hover:border-purple-500 hover:text-purple-400"
            style={{borderColor:'var(--border)',color:'var(--text-muted)',minHeight:'100px'}}>
            <span className="text-xl">+</span>
            <span className="text-xs font-semibold">New Folder</span>
          </button>
        </div>

        {/* Papers */}
        <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{color:'var(--text-muted)'}}>All Papers</div>
        <div className="space-y-2">
          {(papers ?? []).length === 0 && (
            <div className="text-center py-12" style={{color:'var(--text-muted)'}}>
              <div className="text-4xl mb-3 opacity-40">📄</div>
              <div className="text-sm font-semibold">No papers yet</div>
              <div className="text-xs mt-1">Upload a PDF to get started</div>
            </div>
          )}
          {(papers ?? []).map((p: any) => (
            <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl border transition-all hover:border-purple-500 cursor-pointer group"
              style={{background:'var(--surface2)',borderColor:'var(--border)'}}>
              <div className="w-9 h-10 rounded flex items-center justify-center text-lg shrink-0" style={{background:'var(--surface3)'}}>📄</div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{p.name}</div>
                <div className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>{p.subject} · {p.year ?? 'Unknown year'}</div>
              </div>
              {p.score !== null && <div className="font-bold text-sm" style={{color:'var(--accent)'}}>{p.score}%</div>}
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${p.completed ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                {p.completed ? 'Done' : 'Pending'}
              </span>
              <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <a href={`/dashboard/practice?paper=${p.id}`} className="w-7 h-7 rounded flex items-center justify-center text-xs border transition-all hover:border-purple-500"
                  style={{background:'var(--surface3)',borderColor:'var(--border)'}}>▶</a>
                <button className="w-7 h-7 rounded flex items-center justify-center text-xs border transition-all hover:border-red-400"
                  style={{background:'var(--surface3)',borderColor:'var(--border)'}}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
