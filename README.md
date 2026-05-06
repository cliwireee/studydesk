# StudyDesk

AI-powered past paper practice platform.

## Setup

1. Clone this repo
2. Copy `.env.example` to `.env.local` and fill in your keys
3. Run the SQL in `supabase/schema.sql` in your Supabase dashboard
4. `npm install && npm run dev`

## Stack

- Next.js 15 (App Router)
- Supabase (auth, database, storage)
- OpenAI GPT-4o-mini (AI grading)
- Stripe (subscriptions)
- Vercel (hosting)
