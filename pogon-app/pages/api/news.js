
export default async function handler(req, res) {
  try {
    const r = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.TAVILY_API_KEY,
        query: 'Pogoń Szczecin piłka nożna newsy transfery',
        max_results: 7,
        include_domains: ['pogonszczecin.pl','sport.pl','meczyki.pl','weszlo.com']
      })
    })
    const data = await r.json()
    res.json({ articles: data.results || [] })
  } catch(e) {
    res.json({ articles: [] })
  }
}
