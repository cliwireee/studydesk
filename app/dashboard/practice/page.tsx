'use client'
import { useState, useRef, useEffect } from 'react'

type Message = { role: 'question' | 'answer' | 'feedback' | 'system'; content: string; grade?: 'correct' | 'partial' | 'incorrect'; score?: number; maxScore?: number; modelAnswer?: string }

export default function PracticePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId] = useState(() => crypto.randomUUID())
  const [qIndex, setQIndex] = useState(0)
  const [showModel, setShowModel] = useState<Record<number, boolean>>({})
  const bottomRef = useRef<HTMLDivElement>(null)

  const samplePaper = {
    name: 'A-Level Physics Paper 1 2023',
    questions: [
      { q: 'A car travels 120 km in 1.5 hours. Calculate its average speed in km/h.', marks: 2 },
      { q: 'State the difference between a scalar and a vector quantity. Give one example of each.', marks: 3 },
      { q: "State Newton's Second Law of Motion and write the equation relating force, mass, and acceleration.", marks: 3 },
      { q: 'A ball of mass 0.5 kg is thrown upward at 20 m/s. Calculate the maximum height reached. (g = 10 m/s²)', marks: 4 },
    ]
  }

  useEffect(() => {
    setMessages([{ role: 'system', content: `📚 Starting: **${samplePaper.name}**\nAnswer each question below. You'll get AI feedback after each one.` }])
    setTimeout(() => askQuestion(0), 300)
  }, [])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  function askQuestion(idx: number) {
    if (idx >= samplePaper.questions.length) {
      setMessages(m => [...m, { role: 'system', content: '🎉 Paper complete! Check your Scores page for a full breakdown.' }])
      return
    }
    const q = samplePaper.questions[idx]
    setMessages(m => [...m, { role: 'question', content: q.q, maxScore: q.marks }])
  }

  async function submit() {
    if (!input.trim() || loading) return
    const answer = input.trim()
    setInput('')
    setMessages(m => [...m, { role: 'answer', content: answer }])
    setLoading(true)

    try {
      const res = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: samplePaper.questions[qIndex].q, answer, marks: samplePaper.questions[qIndex].marks, sessionId })
      })
      const data = await res.json()
      if (data.limitReached) {
        setMessages(m => [...m, { role: 'system', content: '⚠️ Daily AI grading limit reached. [Upgrade to Pro](/dashboard/upgrade) for unlimited grades.' }])
      } else {
        setMessages(m => [...m, { role: 'feedback', content: data.feedback, grade: data.grade, score: data.score, maxScore: samplePaper.questions[qIndex].marks, modelAnswer: data.modelAnswer }])
        const next = qIndex + 1
        setQIndex(next)
        setTimeout(() => askQuestion(next), 800)
      }
    } catch {
      setMessages(m => [...m, { role: 'system', content: 'Error getting feedback. Please try again.' }])
    }
    setLoading(false)
  }

  const gradeColors = { correct: { bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.3)', text: '#4ade80', icon: '✅' }, partial: { bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.3)', text: '#fbbf24', icon: '🟡' }, incorrect: { bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.3)', text: '#f87171', icon: '❌' } }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-3 border-b shrink-0" style={{background:'var(--surface)',borderColor:'var(--border)'}}>
        <div>
          <div className="font-bold text-sm">{samplePaper.name}</div>
          <div className="text-xs" style={{color:'var(--text-muted)'}}>{qIndex} / {samplePaper.questions.length} answered</div>
        </div>
        <div className="w-32 h-1.5 rounded-full overflow-hidden" style={{background:'var(--border)'}}>
          <div className="h-full rounded-full" style={{width:`${(qIndex/samplePaper.questions.length)*100}%`,background:'var(--accent)',transition:'width 0.4s ease'}} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {messages.map((msg, i) => (
          <div key={i}>
            {msg.role === 'system' && (
              <div className="text-xs px-4 py-3 rounded-xl border" style={{background:'var(--surface2)',borderColor:'var(--border)',color:'var(--text-muted)'}}>{msg.content}</div>
            )}
            {msg.role === 'question' && (
              <div className="rounded-xl border overflow-hidden" style={{background:'var(--surface2)',borderColor:'var(--border)'}}>
                <div className="px-4 py-2.5 border-b flex items-center gap-2" style={{borderColor:'var(--border)'}}>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{background:'var(--accent)'}}>Q{messages.filter(m=>m.role==='question').indexOf(msg)+1}</span>
                  <span className="text-xs ml-auto" style={{color:'var(--text-muted)'}}>[{msg.maxScore} mark{msg.maxScore !== 1 ? 's' : ''}]</span>
                </div>
                <div className="px-4 py-3 text-sm leading-relaxed">{msg.content}</div>
              </div>
            )}
            {msg.role === 'answer' && (
              <div className="ml-8 rounded-xl border" style={{background:'var(--surface)',borderColor:'var(--border)'}}>
                <div className="px-4 py-2 border-b text-xs font-semibold" style={{borderColor:'var(--border)',color:'var(--text-muted)'}}>Your Answer</div>
                <div className="px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              </div>
            )}
            {msg.role === 'feedback' && msg.grade && (
              <div className="rounded-xl border overflow-hidden" style={{background: gradeColors[msg.grade].bg, borderColor: gradeColors[msg.grade].border}}>
                <div className="px-4 py-2.5 border-b flex items-center gap-2" style={{borderColor: gradeColors[msg.grade].border}}>
                  <span>{gradeColors[msg.grade].icon}</span>
                  <span className="text-xs font-bold" style={{color: gradeColors[msg.grade].text}}>
                    {msg.grade === 'correct' ? 'Correct' : msg.grade === 'partial' ? 'Partially Correct' : 'Incorrect'}
                  </span>
                  <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full" style={{background:`${gradeColors[msg.grade].text}20`,color: gradeColors[msg.grade].text}}>
                    {msg.score}/{msg.maxScore}
                  </span>
                </div>
                <div className="px-4 py-3 text-sm leading-relaxed">{msg.content}</div>
                {msg.modelAnswer && (
                  <div className="px-4 pb-3">
                    <button onClick={() => setShowModel(s => ({...s, [i]: !s[i]}))} className="text-xs font-semibold" style={{color:'var(--accent)'}}>
                      {showModel[i] ? '▼ Hide model answer' : '▶ Show model answer'}
                    </button>
                    {showModel[i] && (
                      <div className="mt-2 text-xs leading-relaxed px-3 py-2 rounded-lg" style={{background:'rgba(124,106,247,0.1)',color:'var(--text)'}}>{msg.modelAnswer}</div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-1.5 px-4 py-3 rounded-xl border items-center" style={{background:'var(--surface2)',borderColor:'var(--border)'}}>
            {[0,1,2].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full" style={{background:'var(--accent)',animation:`bounce 1.2s ${i*0.2}s infinite`}} />
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-6 py-4 border-t shrink-0" style={{background:'var(--surface)',borderColor:'var(--border)'}}>
        <div className="flex gap-2">
          <textarea value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }}
            placeholder="Type your answer... (Enter to submit, Shift+Enter for new line)"
            rows={2} className="flex-1 text-sm px-3 py-2.5 rounded-xl outline-none resize-none leading-relaxed"
            style={{background:'var(--surface2)',border:'1px solid var(--border)',color:'var(--text)'}} />
          <button onClick={submit} disabled={loading || !input.trim()}
            className="w-10 h-10 rounded-xl text-white flex items-center justify-center self-end transition-all hover:opacity-90 disabled:opacity-40"
            style={{background:'var(--accent)'}}>↑</button>
        </div>
      </div>
      <style>{`@keyframes bounce{0%,80%,100%{transform:scale(0.8);opacity:0.3}40%{transform:scale(1);opacity:1}}`}</style>
    </div>
  )
}
