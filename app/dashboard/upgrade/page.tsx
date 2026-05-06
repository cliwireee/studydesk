export default function UpgradePage() {
  return (
    <div className="flex-1 overflow-y-auto flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        <div className="text-5xl mb-4">⚡</div>
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Go Pro</h1>
        <p className="mb-8" style={{color:'var(--text-muted)'}}>Unlock unlimited AI grading and full analytics</p>

        <div className="grid grid-cols-2 gap-4 mb-8 text-left">
          {[
            { plan: 'Free', price: '£0/mo', features: ['10 AI grades per day','Upload up to 10 papers','Basic score tracking','Access to study resource links'], highlight: false },
            { plan: 'Pro', price: '£15/mo', features: ['Unlimited AI grading','Unlimited paper uploads','Full performance analytics','Priority AI feedback (GPT-4o)','Early access to new features'], highlight: true },
          ].map(p => (
            <div key={p.plan} className={`p-6 rounded-2xl border ${p.highlight ? 'border-purple-500' : ''}`}
              style={{background:'var(--surface2)',borderColor: p.highlight ? '#7c6af7' : 'var(--border)'}}>
              {p.highlight && <div className="text-xs font-bold text-purple-400 mb-2 uppercase tracking-wider">Most Popular</div>}
              <div className="text-xl font-extrabold mb-1">{p.plan}</div>
              <div className="text-2xl font-extrabold mb-4" style={{color: p.highlight ? 'var(--accent)' : 'var(--text)'}}>{p.price}</div>
              <ul className="space-y-2 mb-6">
                {p.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <span style={{color: p.highlight ? '#4ade80' : 'var(--text-muted)'}}>✓</span>
                    <span style={{color: p.highlight ? 'var(--text)' : 'var(--text-muted)'}}>{f}</span>
                  </li>
                ))}
              </ul>
              {p.highlight ? (
                <button className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90" style={{background:'var(--accent)'}}>
                  Upgrade Now
                </button>
              ) : (
                <div className="w-full py-2.5 rounded-xl text-sm font-semibold text-center border" style={{borderColor:'var(--border)',color:'var(--text-muted)'}}>Current Plan</div>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs" style={{color:'var(--text-muted)'}}>Stripe payment coming soon. Cancel anytime.</p>
      </div>
    </div>
  )
}
