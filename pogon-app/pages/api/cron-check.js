
import webpush from 'web-push'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
)

export default async function handler(req, res) {
  if (req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'unauthorized' })
  }
  
  const key = process.env.API_FOOTBALL_KEY
  const r = await fetch('https://v3.football.api-sports.io/fixtures?team=271&live=all', {
    headers: { 'x-apisports-key': key }
  })
  const data = await r.json()
  const match = data.response?.[0]
  if (!match) return res.json({ ok: true, live: false })
  
  const score = `${match.goals.home}-${match.goals.away}`
  const { data: last } = await supabase.from('match_state').select('*').eq('id',1).single()
  
  if (!last || last.last_score !== score) {
    await supabase.from('match_state').upsert({ id:1, last_score: score, updated_at: new Date().toISOString() })
    
    const { data: subs } = await supabase.from('push_subscriptions').select('subscription')
    const payload = JSON.stringify({
      title: `GOOOL! ${match.teams.home.name} ${match.goals.home}:${match.goals.away} ${match.teams.away.name}`,
      body: `${match.fixture.status.elapsed}' - Pogoń gra!`,
      icon: '/icon.png'
    })
    
    for (const s of subs || []) {
      try { await webpush.sendNotification(s.subscription, payload) } catch(e){}
    }
  }
  
  res.json({ ok: true, score })
}
