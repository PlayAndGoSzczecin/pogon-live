
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

export default function Home() {
  const [score, setScore] = useState(null)
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [subbed, setSubbed] = useState(false)

  useEffect(() => {
    loadData()
    const i = setInterval(loadData, 60000)
    return () => clearInterval(i)
  }, [])

  async function loadData() {
    try {
      const s = await fetch('/api/score').then(r=>r.json())
      setScore(s)
      const n = await fetch('/api/news').then(r=>r.json())
      setNews(n.articles || [])
    } catch(e){} finally { setLoading(false) }
  }

  async function enablePush() {
    if (!('serviceWorker' in navigator)) return alert('Brak wsparcia')
    const reg = await navigator.serviceWorker.register('/sw.js')
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC)
    })
    await fetch('/api/subscribe', { method:'POST', body: JSON.stringify(sub) })
    await supabase.from('push_subscriptions').upsert({ endpoint: sub.endpoint, subscription: sub })
    setSubbed(true)
    alert('Powiadomienia włączone! Dostaniesz gola na żywo.')
  }

  return (
    <div className="container">
      <h1>POGOŃ SZCZECIN</h1>
      
      <div className="card">
        <div className="badge">NA ŻYWO</div>
        <h3>{score?.teams || 'Ładowanie...'}</h3>
        {score ? (
          <>
            <div className="score">{score.goals_home} : {score.goals_away}</div>
            <p style={{textAlign:'center', opacity:0.7}}>{score.status} • {score.minute}'</p>
          </>
        ) : <p>{loading ? 'Sprawdzam mecz...' : 'Brak meczu dziś'}</p>}
        <button onClick={enablePush} disabled={subbed}>
          {subbed ? '✓ Powiadomienia aktywne' : 'Włącz powiadomienia o golach'}
        </button>
      </div>

      <div className="card">
        <h3>AI News — Pogoń</h3>
        {news.slice(0,5).map((a,i)=>(
          <div key={i} style={{marginBottom:12, paddingBottom:12, borderBottom:'1px solid #1e2a44'}}>
            <a href={a.url} target="_blank" style={{color:'#fff', textDecoration:'none', fontWeight:600}}>{a.title}</a>
            <p style={{opacity:0.7, fontSize:13, margin:'4px 0'}}>{a.content?.slice(0,120)}...</p>
          </div>
        ))}
        {news.length===0 && <p style={{opacity:0.6}}>Ładuję newsy...</p>}
      </div>

      <div className="card" style={{textAlign:'center', opacity:0.6, fontSize:12}}>
        Duma Pomorza • v1.0 • {new Date().toLocaleDateString('pl-PL')}
      </div>
    </div>
  )
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}
