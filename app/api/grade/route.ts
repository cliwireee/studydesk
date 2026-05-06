import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createAdminClient } from '@/lib/supabase/server'

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

const FREE_DAILY_LIMIT = 10

export async function POST(req: NextRequest) {
  try {
    const supabase = await createAdminClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Check plan
    const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
    const isPro = profile?.plan === 'pro'

    if (!isPro) {
      const today = new Date().toISOString().split('T')[0]
      const { data: usage } = await supabase.from('usage').select('count').eq('user_id', user.id).eq('date', today).single()
      const usedToday = usage?.count ?? 0
      if (usedToday >= FREE_DAILY_LIMIT) {
        return NextResponse.json({ limitReached: true })
      }
      // Increment usage
      await supabase.from('usage').upsert({ user_id: user.id, date: today, count: usedToday + 1 }, { onConflict: 'user_id,date' })
    }

    const { question, answer, marks, sessionId } = await req.json()

    const completion = await getOpenAI().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert A-Level examiner. Grade the student's answer to the exam question. Be fair but rigorous. Respond in JSON with this exact format:
{
  "grade": "correct" | "partial" | "incorrect",
  "score": <number 0 to ${marks}>,
  "feedback": "<2-3 sentences of specific, helpful feedback>",
  "modelAnswer": "<concise model answer that would get full marks>"
}`
        },
        {
          role: 'user',
          content: `Question (${marks} marks): ${question}\n\nStudent's answer: ${answer}`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    })

    const result = JSON.parse(completion.choices[0].message.content ?? '{}')

    // Save to sessions if sessionId provided
    if (sessionId) {
      await supabase.from('session_answers').insert({
        user_id: user.id,
        session_id: sessionId,
        question,
        answer,
        grade: result.grade,
        score: result.score,
        max_score: marks,
        feedback: result.feedback,
        model_answer: result.modelAnswer,
      })
    }

    return NextResponse.json(result)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to grade answer' }, { status: 500 })
  }
}
