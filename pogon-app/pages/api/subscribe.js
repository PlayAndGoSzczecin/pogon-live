
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const sub = JSON.parse(req.body || '{}')
  await supabase.from('push_subscriptions').upsert({ 
    endpoint: sub.endpoint, 
    subscription: sub,
    created_at: new Date().toISOString()
  })
  res.json({ ok: true })
}
