
export default async function handler(req, res) {
  try {
    const key = process.env.API_FOOTBALL_KEY
    const today = new Date().toISOString().split('T')[0]
    const r = await fetch(`https://v3.football.api-sports.io/fixtures?team=271&date=${today}&season=2024`, {
      headers: { 'x-apisports-key': key }
    })
    const data = await r.json()
    const match = data.response?.[0]
    if (!match) return res.json(null)
    res.json({
      teams: `${match.teams.home.name} vs ${match.teams.away.name}`,
      goals_home: match.goals.home,
      goals_away: match.goals.away,
      status: match.fixture.status.short,
      minute: match.fixture.status.elapsed
    })
  } catch(e) {
    res.status(500).json({ error: e.message })
  }
}
