const accounts = { github: 'Sanjula-20', leetcode: 'Ssanjula2007' }
const cache = new Map()
const ttl = 15 * 60 * 1000

export function parseGithubCalendar(html) {
  const tips = new Map()
  for (const match of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/g)) {
    const id = match[1].match(/\bfor="([^"]+)"/)?.[1]
    const count = match[2].trim().match(/^([\d,]+) contributions?\b/i)?.[1]
    if (id && count) tips.set(id, Number(count.replaceAll(',', '')))
  }
  const days = new Map()
  for (const match of html.matchAll(/<[^<>]+\bdata-date="(\d{4}-\d{2}-\d{2})"[^<>]*>/g)) {
    const tag = match[0]
    const level = Number(tag.match(/\bdata-level="([0-4])"/)?.[1] ?? -1)
    if (level < 0) continue
    const id = tag.match(/\bid="([^"]+)"/)?.[1]
    const rawCount = tag.match(/\bdata-count="(\d+)"/)?.[1]
    days.set(match[1], { date: match[1], level, count: level === 0 ? 0 : rawCount !== undefined ? Number(rawCount) : tips.get(id) ?? null })
  }
  if (days.size < 300) throw new Error('GitHub calendar unavailable')
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export function parseLeetcodeCalendar(calendars) {
  const counts = new Map()
  for (const calendar of calendars) {
    const entries = JSON.parse(calendar?.submissionCalendar || '{}')
    for (const [timestamp, value] of Object.entries(entries)) {
      const count = Number(value)
      const date = new Date(Number(timestamp) * 1000)
      if (!Number.isFinite(date.getTime()) || !Number.isFinite(count) || count < 0) continue
      const key = date.toISOString().slice(0, 10)
      counts.set(key, (counts.get(key) || 0) + count)
    }
  }
  return [...counts].map(([date, count]) => ({ date, count, level: Math.min(4, count) }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

async function loadActivity(platform) {
  const username = accounts[platform]
  const signal = AbortSignal.timeout(9000)
  if (platform === 'github') {
    const response = await fetch('https://github.com/users/' + username + '/contributions', {
      signal, headers: { 'User-Agent': 'PortfolioActivity/1.0', Accept: 'text/html' },
    })
    if (!response.ok) throw new Error('GitHub unavailable')
    return { username, days: parseGithubCalendar(await response.text()) }
  }
  const year = new Date().getUTCFullYear()
  const query = 'query userProfileCalendar($username: String!, $year: Int!, $previous: Int!) { matchedUser(username: $username) { current: userCalendar(year: $year) { submissionCalendar } previous: userCalendar(year: $previous) { submissionCalendar } } }'
  const response = await fetch('https://leetcode.com/graphql/', {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com/u/' + username + '/', 'User-Agent': 'Mozilla/5.0' },
    body: JSON.stringify({ query, variables: { username, year, previous: year - 1 } }),
  })
  if (!response.ok) throw new Error('LeetCode unavailable')
  const result = await response.json()
  const user = result.data?.matchedUser
  if (result.errors?.length || !user?.current?.submissionCalendar) throw new Error('LeetCode calendar unavailable')
  return { username, days: parseLeetcodeCalendar([user.previous, user.current]) }
}

export default async function activityHandler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' })
  const platform = new URL(req.url, 'http://localhost').searchParams.get('platform')
  if (!Object.hasOwn(accounts, platform)) return res.status(400).json({ error: 'Unknown platform.' })
  try {
    const saved = cache.get(platform)
    const data = saved && Date.now() - saved.time < ttl ? saved.data : await loadActivity(platform)
    if (!saved || saved.data !== data) cache.set(platform, { time: Date.now(), data })
    return res.status(200).json(data)
  } catch {
    return res.status(503).json({ error: 'Activity is temporarily unavailable.' })
  }
}
