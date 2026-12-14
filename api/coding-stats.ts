import type { IncomingMessage, ServerResponse } from 'node:http'

export const HANDLES = {
    leetcode: 'mayank18500',
    codechef: 'mayank18500',
    codeforces: 'mayank18500',
    github: 'mayank18500',
} as const

interface ReqLike {
    url?: string
    query?: Record<string, string | string[] | undefined>
}

interface ResLike extends ServerResponse {
    status?: (code: number) => ResLike
    json?: (body: unknown) => void
}

async function fetchWithTimeout(
    url: string,
    init: RequestInit = {},
    timeoutMs = 7000
): Promise<Response> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        return await fetch(url, { ...init, signal: controller.signal })
    } finally {
        clearTimeout(timer)
    }
}

function toIsoDateUTC(epochSeconds: number): string {
    return new Date(epochSeconds * 1000).toISOString().slice(0, 10)
}

function computeStreaks(days: Array<{ date: string; count: number }>): {
    currentStreak: number
    longestStreak: number
    activeDays: number
} {
    let longestStreak = 0
    let running = 0
    let activeDays = 0

    for (const day of days) {
        if (day.count > 0) {
            activeDays += 1
            running += 1
            if (running > longestStreak) longestStreak = running
        } else {
            running = 0
        }
    }

    // Current streak: allow today to be 0 if yesterday was active (in-progress day)
    let currentStreak = 0
    for (let i = days.length - 1; i >= 0; i--) {
        if (days[i].count > 0) {
            currentStreak += 1
        } else if (i === days.length - 1) {
            continue
        } else {
            break
        }
    }

    return { currentStreak, longestStreak, activeDays }
}

async function fetchLeetCode(handle: string) {
    const profileUrl = `https://leetcode.com/u/${handle}/`
    const query = `
      query userProfileAndContest($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
            }
          }
          userCalendar {
            submissionCalendar
          }
        }
        userContestRanking(username: $username) {
          rating
          attendedContestsCount
          globalRanking
          topPercentage
        }
        userContestRankingHistory(username: $username) {
          attended
          rating
        }
      }
    `

    try {
        const res = await fetchWithTimeout('https://leetcode.com/graphql', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Origin': 'https://leetcode.com',
                'Referer': `https://leetcode.com/u/${handle}/`,
                'User-Agent':
                    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            },
            body: JSON.stringify({ query, variables: { username: handle } }),
        })

        if (res.ok) {
            const json = (await res.json()) as {
                data?: {
                    matchedUser?: {
                        submitStatsGlobal?: {
                            acSubmissionNum?: Array<{ difficulty: string; count: number }>
                        }
                        userCalendar?: {
                            submissionCalendar?: string
                        }
                    }
                    userContestRanking?: {
                        rating?: number
                        attendedContestsCount?: number
                        globalRanking?: number
                        topPercentage?: number
                    }
                    userContestRankingHistory?: Array<{ attended?: boolean; rating?: number }>
                }
            }

            const matched = json.data?.matchedUser
            if (matched) {
                const acList = matched.submitStatsGlobal?.acSubmissionNum ?? []
                const getCount = (diff: string) =>
                    acList.find((item) => item.difficulty === diff)?.count ?? 0

                const totalSolved = getCount('All')
                const easySolved = getCount('Easy')
                const mediumSolved = getCount('Medium')
                const hardSolved = getCount('Hard')

                const ranking = json.data?.userContestRanking
                const history = json.data?.userContestRankingHistory ?? []
                const attendedRatings = history
                    .filter((h) => h.attended && typeof h.rating === 'number')
                    .map((h) => Math.round(h.rating as number))

                const currentRating =
                    typeof ranking?.rating === 'number' ? Math.round(ranking.rating) : null
                const maxRating =
                    attendedRatings.length > 0
                        ? Math.max(...attendedRatings, currentRating ?? 0)
                        : currentRating

                const dailyActivity: Record<string, number> = {}
                if (matched.userCalendar?.submissionCalendar) {
                    try {
                        const parsed = JSON.parse(
                            matched.userCalendar.submissionCalendar
                        ) as Record<string, number>
                        for (const [ts, count] of Object.entries(parsed)) {
                            const epoch = Number(ts)
                            if (Number.isFinite(epoch) && count > 0) {
                                const iso = toIsoDateUTC(epoch)
                                dailyActivity[iso] = (dailyActivity[iso] ?? 0) + count
                            }
                        }
                    } catch {
                        // ignore malformed calendar JSON
                    }
                }

                const topPct =
                    typeof ranking?.topPercentage === 'number'
                        ? `Top ${ranking.topPercentage.toFixed(1)}%`
                        : ranking?.globalRanking
                        ? `Global #${ranking.globalRanking.toLocaleString()}`
                        : null

                return {
                    id: 'leetcode' as const,
                    name: 'LeetCode',
                    handle,
                    profileUrl,
                    rating: currentRating,
                    maxRating,
                    rankLabel: topPct,
                    solved: totalSolved,
                    contests: ranking?.attendedContestsCount ?? (attendedRatings.length || null),
                    breakdown: {
                        easy: easySolved,
                        medium: mediumSolved,
                        hard: hardSolved,
                        label: 'Easy / Med / Hard',
                    },
                    dailyActivity,
                    source: 'live' as const,
                }
            }
        }
    } catch {
        // Fall through to secondary mirror
    }

    // Secondary public API fallback (profile + contest + contest history)
    try {
        const [profileRes, contestRes, historyRes] = await Promise.all([
            fetchWithTimeout(`https://leetcode-api-faisalshohag.vercel.app/${handle}`),
            fetchWithTimeout(`https://alfa-leetcode-api.onrender.com/${handle}/contest`, {}, 9000),
            fetchWithTimeout(`https://alfa-leetcode-api.onrender.com/${handle}/contest/history`, {}, 9000),
        ])

        const data = profileRes.ok
            ? ((await profileRes.json()) as {
                  totalSolved?: number
                  easySolved?: number
                  mediumSolved?: number
                  hardSolved?: number
                  ranking?: number
                  submissionCalendar?: Record<string, number>
              })
            : null

        const contestData = contestRes.ok
            ? ((await contestRes.json()) as {
                  contestRating?: number
                  contestsAttended?: number
                  contestGlobalRanking?: number
                  contestTopPercentage?: number
              })
            : null

        const historyData = historyRes.ok
            ? ((await historyRes.json()) as {
                  contestHistory?: Array<{ attended?: boolean; rating?: number }>
              })
            : null

        const attendedRatings = Array.isArray(historyData?.contestHistory)
            ? historyData.contestHistory
                  .filter((h) => h.attended && typeof h.rating === 'number')
                  .map((h) => Math.round(h.rating as number))
            : []

        const currentRating =
            typeof contestData?.contestRating === 'number'
                ? Math.round(contestData.contestRating)
                : attendedRatings.length > 0
                ? attendedRatings[attendedRatings.length - 1]
                : null

        const maxRating =
            attendedRatings.length > 0
                ? Math.max(...attendedRatings, currentRating ?? 0)
                : currentRating

        if (data && typeof data.totalSolved === 'number') {
            const dailyActivity: Record<string, number> = {}
            if (data.submissionCalendar) {
                for (const [ts, count] of Object.entries(data.submissionCalendar)) {
                    const epoch = Number(ts)
                    if (Number.isFinite(epoch) && count > 0) {
                        const iso = toIsoDateUTC(epoch)
                        dailyActivity[iso] = (dailyActivity[iso] ?? 0) + count
                    }
                }
            }
            const rankLabel =
                typeof contestData?.contestTopPercentage === 'number'
                    ? `Top ${contestData.contestTopPercentage.toFixed(1)}%`
                    : data.ranking
                    ? `Rank #${data.ranking.toLocaleString()}`
                    : null

            return {
                id: 'leetcode' as const,
                name: 'LeetCode',
                handle,
                profileUrl,
                rating: currentRating,
                maxRating,
                rankLabel,
                solved: data.totalSolved,
                contests: contestData?.contestsAttended ?? (attendedRatings.length || null),
                breakdown: {
                    easy: data.easySolved ?? 0,
                    medium: data.mediumSolved ?? 0,
                    hard: data.hardSolved ?? 0,
                    label: 'Easy / Med / Hard',
                },
                dailyActivity,
                source: 'live' as const,
            }
        }
    } catch {
        // ignore
    }

    return null
}

async function fetchCodeforces(handle: string) {
    const profileUrl = `https://codeforces.com/profile/${handle}`
    try {
        const [infoRes, ratingRes, statusRes] = await Promise.all([
            fetchWithTimeout(`https://codeforces.com/api/user.info?handles=${handle}`),
            fetchWithTimeout(`https://codeforces.com/api/user.rating?handle=${handle}`),
            fetchWithTimeout(
                `https://codeforces.com/api/user.status?handle=${handle}&from=1&count=3000`
            ),
        ])

        const infoJson = infoRes.ok
            ? ((await infoRes.json()) as {
                  status: string
                  result?: Array<{
                      rating?: number
                      maxRating?: number
                      rank?: string
                      maxRank?: string
                  }>
              })
            : null

        const ratingJson = ratingRes.ok
            ? ((await ratingRes.json()) as {
                  status: string
                  result?: Array<{ rank?: number; newRating?: number }>
              })
            : null

        const statusJson = statusRes.ok
            ? ((await statusRes.json()) as {
                  status: string
                  result?: Array<{
                      creationTimeSeconds?: number
                      verdict?: string
                      problem?: {
                          contestId?: number
                          problemsetName?: string
                          index?: string
                          name?: string
                          rating?: number
                      }
                  }>
              })
            : null

        const user = infoJson?.status === 'OK' ? infoJson.result?.[0] : undefined
        if (!user && statusJson?.status !== 'OK') return null

        const solvedKeys = new Set<string>()
        const dailyActivity: Record<string, number> = {}
        let easy = 0
        let medium = 0
        let hard = 0

        if (statusJson?.status === 'OK' && Array.isArray(statusJson.result)) {
            for (const sub of statusJson.result) {
                if (sub.verdict !== 'OK') continue

                if (typeof sub.creationTimeSeconds === 'number') {
                    const iso = toIsoDateUTC(sub.creationTimeSeconds)
                    dailyActivity[iso] = (dailyActivity[iso] ?? 0) + 1
                }

                const p = sub.problem
                if (!p) continue
                const key = `${p.contestId ?? p.problemsetName ?? 'ext'}:${p.index ?? ''}:${p.name ?? ''}`
                if (!solvedKeys.has(key)) {
                    solvedKeys.add(key)
                    const pRating = p.rating ?? 1200
                    if (pRating <= 1100) easy += 1
                    else if (pRating <= 1500) medium += 1
                    else hard += 1
                }
            }
        }

        const contests =
            ratingJson?.status === 'OK' && Array.isArray(ratingJson.result)
                ? ratingJson.result.length
                : null

        const bestContestRank =
            ratingJson?.status === 'OK' && Array.isArray(ratingJson.result) && ratingJson.result.length > 0
                ? Math.min(...ratingJson.result.map((r) => r.rank ?? Infinity))
                : null

        const rankText = user?.rank
            ? `${user.rank.charAt(0).toUpperCase()}${user.rank.slice(1)}`
            : bestContestRank && Number.isFinite(bestContestRank)
            ? `Best #${bestContestRank}`
            : null

        return {
            id: 'codeforces' as const,
            name: 'Codeforces',
            handle,
            profileUrl,
            rating: typeof user?.rating === 'number' ? user.rating : null,
            maxRating: typeof user?.maxRating === 'number' ? user.maxRating : null,
            rankLabel:
                rankText && bestContestRank && Number.isFinite(bestContestRank)
                    ? `${rankText} · Best #${bestContestRank}`
                    : rankText,
            solved: solvedKeys.size > 0 ? solvedKeys.size : null,
            contests,
            breakdown: {
                easy,
                medium,
                hard,
                label: '≤1100 / 1200–1500 / 1600+',
            },
            dailyActivity,
            source: 'live' as const,
        }
    } catch {
        return null
    }
}

function getCodeChefStars(rating: number | null): string | null {
    if (rating === null) return null
    if (rating < 1400) return '1★'
    if (rating < 1600) return '2★'
    if (rating < 1800) return '3★'
    if (rating < 2000) return '4★'
    if (rating < 2200) return '5★'
    if (rating < 2500) return '6★'
    return '7★'
}

async function fetchCodeChef(handle: string) {
    const profileUrl = `https://www.codechef.com/users/${handle}`
    try {
        const res = await fetchWithTimeout(profileUrl, {
            headers: {
                'User-Agent':
                    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml',
            },
        })

        if (res.ok) {
            const html = await res.text()
            const ratingMatch = html.match(/class="rating-number"[^>]*>\s*(\d+)/i)
            const maxMatch = html.match(/Highest Rating\s*(\d+)/i)
            const solvedMatch =
                html.match(/Total Problems Solved:\s*(\d+)/i) ??
                html.match(/Fully Solved\s*\((\d+)\)/i)
            const globalRankMatch = html.match(
                /<strong>(\d+)<\/strong>\s*<\/a>\s*Global Rank/i
            )

            const rating = ratingMatch ? Number(ratingMatch[1]) : null
            const maxRating = maxMatch ? Number(maxMatch[1]) : rating
            const solved = solvedMatch ? Number(solvedMatch[1]) : null
            const stars = getCodeChefStars(rating)
            const globalRank = globalRankMatch ? Number(globalRankMatch[1]) : null

            let contests: number | null = null
            const allRatingMatch = html.match(/var\s+all_rating\s*=\s*(\[[\s\S]*?\]);/i)
            if (allRatingMatch) {
                try {
                    const arr = JSON.parse(allRatingMatch[1]) as unknown[]
                    if (Array.isArray(arr)) contests = arr.length
                } catch {
                    // ignore
                }
            }

            const dailyActivity: Record<string, number> = {}
            const heatMatch = html.match(
                /userDailySubmissionsStats\s*=\s*(\[[\s\S]*?\]);/i
            )
            if (heatMatch) {
                try {
                    const arr = JSON.parse(heatMatch[1]) as Array<{
                        date?: string
                        value?: number
                    }>
                    for (const item of arr) {
                        if (item.date && typeof item.value === 'number' && item.value > 0) {
                            // Normalize YYYY-M-D to YYYY-MM-DD if needed
                            const parts = item.date.split('-')
                            if (parts.length === 3) {
                                const iso = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
                                dailyActivity[iso] = (dailyActivity[iso] ?? 0) + item.value
                            }
                        }
                    }
                } catch {
                    // ignore
                }
            }

            if (rating !== null || solved !== null) {
                return {
                    id: 'codechef' as const,
                    name: 'CodeChef',
                    handle,
                    profileUrl,
                    rating,
                    maxRating,
                    rankLabel:
                        stars && globalRank
                            ? `${stars} · Global #${globalRank.toLocaleString()}`
                            : stars,
                    solved,
                    contests,
                    breakdown: {
                        label: contests !== null ? `${contests} Rated Contests` : 'Competitive',
                    },
                    dailyActivity,
                    source: 'live' as const,
                }
            }
        }
    } catch {
        // Fall through to community mirror
    }

    // Secondary community API fallback
    try {
        const res = await fetchWithTimeout(`https://codechef-api.vercel.app/handle/${handle}`)
        if (res.ok) {
            const data = (await res.json()) as {
                success?: boolean
                currentRating?: number
                highestRating?: number
                stars?: string
                globalRank?: number
                heatMap?: Array<{ date?: string; value?: number }>
                ratingData?: unknown[]
            }
            if (data.success !== false && typeof data.currentRating === 'number') {
                const dailyActivity: Record<string, number> = {}
                if (Array.isArray(data.heatMap)) {
                    for (const item of data.heatMap) {
                        if (item.date && typeof item.value === 'number' && item.value > 0) {
                            const parts = item.date.split('-')
                            if (parts.length === 3) {
                                const iso = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
                                dailyActivity[iso] = (dailyActivity[iso] ?? 0) + item.value
                            }
                        }
                    }
                }
                return {
                    id: 'codechef' as const,
                    name: 'CodeChef',
                    handle,
                    profileUrl,
                    rating: data.currentRating,
                    maxRating: data.highestRating ?? data.currentRating,
                    rankLabel: data.stars ?? getCodeChefStars(data.currentRating),
                    solved: null,
                    contests: Array.isArray(data.ratingData) ? data.ratingData.length : null,
                    breakdown: {
                        label: Array.isArray(data.ratingData)
                            ? `${data.ratingData.length} Rated Contests`
                            : 'Competitive',
                    },
                    dailyActivity,
                    source: 'live' as const,
                }
            }
        }
    } catch {
        // ignore
    }

    return null
}

function summarizeGitHubEvent(ev: {
    id?: string
    type?: string
    repo?: { name?: string }
    payload?: {
        size?: number
        commits?: Array<{ message?: string }>
        action?: string
        ref_type?: string
        ref?: string
        pull_request?: { title?: string }
    }
    created_at?: string
}) {
    const repo = ev.repo?.name ?? 'repository'
    const shortRepo = repo.includes('/') ? repo.split('/')[1] : repo
    const repoUrl = `https://github.com/${repo}`

    let summary = `Activity on ${shortRepo}`
    switch (ev.type) {
        case 'PushEvent': {
            const count = ev.payload?.size ?? ev.payload?.commits?.length ?? 1
            const msg = ev.payload?.commits?.[0]?.message?.split('\n')[0]
            summary = msg
                ? `Pushed ${count} commit${count > 1 ? 's' : ''}: "${msg.slice(0, 56)}${msg.length > 56 ? '…' : ''}"`
                : `Pushed ${count} commit${count > 1 ? 's' : ''} to ${shortRepo}`
            break
        }
        case 'CreateEvent':
            summary = `Created ${ev.payload?.ref_type ?? 'branch'}${ev.payload?.ref ? ` (${ev.payload.ref})` : ''} in ${shortRepo}`
            break
        case 'PullRequestEvent':
            summary = `${ev.payload?.action ?? 'Updated'} PR${ev.payload?.pull_request?.title ? `: ${ev.payload.pull_request.title.slice(0, 50)}` : ''} in ${shortRepo}`
            break
        case 'IssuesEvent':
            summary = `${ev.payload?.action ?? 'Updated'} an issue in ${shortRepo}`
            break
        case 'WatchEvent':
            summary = `Starred ${repo}`
            break
        case 'ForkEvent':
            summary = `Forked ${repo}`
            break
        default:
            summary = `${(ev.type ?? 'Event').replace(/Event$/, '')} in ${shortRepo}`
    }

    return {
        id: ev.id ?? `${repo}-${ev.created_at ?? Math.random()}`,
        type: (ev.type ?? 'Activity').replace(/Event$/, ''),
        repo: shortRepo,
        repoUrl,
        summary,
        createdAt: ev.created_at ?? new Date().toISOString(),
    }
}

async function fetchGitHub(handle: string) {
    const profileUrl = `https://github.com/${handle}`
    const ghHeaders: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Mayank-Portfolio-Telemetry',
    }
    if (process.env.GITHUB_TOKEN) {
        ghHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    }

    try {
        const [userRes, reposRes, contribRes, eventsRes] = await Promise.all([
            fetchWithTimeout(`https://api.github.com/users/${handle}`, { headers: ghHeaders }),
            fetchWithTimeout(
                `https://api.github.com/users/${handle}/repos?per_page=100&sort=updated`,
                { headers: ghHeaders }
            ),
            fetchWithTimeout(
                `https://github-contributions-api.jogruber.de/v4/${handle}?y=last`
            ),
            fetchWithTimeout(
                `https://api.github.com/users/${handle}/events/public?per_page=12`,
                { headers: ghHeaders }
            ),
        ])

        const userJson = userRes.ok
            ? ((await userRes.json()) as {
                  public_repos?: number
                  followers?: number
                  avatar_url?: string
              })
            : null

        const reposJson = reposRes.ok
            ? ((await reposRes.json()) as Array<{
                  stargazers_count?: number
                  language?: string | null
                  fork?: boolean
              }>)
            : []

        let contributions: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }> = []
        let totalLastYear = 0
        let currentYearContributions = 0

        if (contribRes.ok) {
            const cJson = (await contribRes.json()) as {
                total?: Record<string, number>
                contributions?: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }>
            }
            if (Array.isArray(cJson.contributions)) {
                contributions = cJson.contributions
                totalLastYear = contributions.reduce((sum, d) => sum + (d.count ?? 0), 0)
                const yr = String(new Date().getUTCFullYear())
                currentYearContributions = cJson.total?.[yr] ?? cJson.total?.lastYear ?? totalLastYear
            }
        }

        // Fallback: scrape GitHub contributions calendar HTML if jogruber failed
        if (contributions.length === 0) {
            try {
                const htmlRes = await fetchWithTimeout(
                    `https://github.com/users/${handle}/contributions`,
                    {
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (compatible; PortfolioTelemetry/1.0)',
                        },
                    }
                )
                if (htmlRes.ok) {
                    const html = await htmlRes.text()
                    const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)
                    if (totalMatch) {
                        totalLastYear = Number(totalMatch[1].replace(/,/g, ''))
                    }
                    const dayRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g
                    let m: RegExpExecArray | null
                    const parsedDays: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }> = []
                    while ((m = dayRegex.exec(html)) !== null) {
                        const lvl = Number(m[2]) as 0 | 1 | 2 | 3 | 4
                        parsedDays.push({
                            date: m[1],
                            count: lvl === 0 ? 0 : lvl * 2,
                            level: lvl,
                        })
                    }
                    parsedDays.sort((a, b) => a.date.localeCompare(b.date))
                    contributions = parsedDays
                    if (totalLastYear === 0) {
                        totalLastYear = contributions.reduce((s, d) => s + d.count, 0)
                    }
                    currentYearContributions = totalLastYear
                }
            } catch {
                // ignore
            }
        }

        const totalStars = Array.isArray(reposJson)
            ? reposJson.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0)
            : 0

        const langCounts: Record<string, number> = {}
        if (Array.isArray(reposJson)) {
            for (const r of reposJson) {
                if (r.language && !r.fork) {
                    langCounts[r.language] = (langCounts[r.language] ?? 0) + 1
                }
            }
        }
        const totalLangRepos = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1
        const topLanguages = Object.entries(langCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, count]) => ({
                name,
                count,
                percentage: Math.round((count / totalLangRepos) * 100),
            }))

        const eventsJson = eventsRes.ok ? ((await eventsRes.json()) as unknown[]) : []
        const recentEvents = Array.isArray(eventsJson)
            ? eventsJson.slice(0, 6).map((ev) => summarizeGitHubEvent(ev as never))
            : []

        const { currentStreak, longestStreak, activeDays } = computeStreaks(contributions)

        return {
            handle,
            profileUrl,
            avatarUrl: userJson?.avatar_url,
            publicRepos: userJson?.public_repos ?? reposJson.length ?? 0,
            followers: userJson?.followers ?? 0,
            totalStars,
            totalContributionsLastYear: totalLastYear,
            currentYearContributions,
            currentStreak,
            longestStreak,
            activeDays,
            contributions,
            topLanguages,
            recentEvents,
            source: 'live' as const,
        }
    } catch {
        return null
    }
}

export async function fetchAllCodingStats() {
    const [leetcode, codechef, codeforces, github] = await Promise.all([
        fetchLeetCode(HANDLES.leetcode),
        fetchCodeChef(HANDLES.codechef),
        fetchCodeforces(HANDLES.codeforces),
        fetchGitHub(HANDLES.github),
    ])

    return {
        fetchedAt: new Date().toISOString(),
        platforms: {
            leetcode,
            codechef,
            codeforces,
        },
        github,
    }
}

export default async function handler(req: ReqLike | IncomingMessage, res: ResLike) {
    const urlStr = req.url ?? ''
    const bypassCache = urlStr.includes('refresh=1')

    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader(
        'Cache-Control',
        bypassCache
            ? 'no-store'
            : 'public, s-maxage=300, stale-while-revalidate=600'
    )

    const statusFn = res.status
    try {
        const payload = await fetchAllCodingStats()
        const body = JSON.stringify(payload)
        if (typeof statusFn === 'function') {
            const nextRes = statusFn.call(res, 200)
            if (typeof nextRes.json === 'function') {
                nextRes.json(payload)
                return
            }
        }
        res.statusCode = 200
        res.end(body)
    } catch (err) {
        const errorBody = {
            error: err instanceof Error ? err.message : 'Failed to fetch coding stats',
        }
        if (typeof statusFn === 'function') {
            const nextRes = statusFn.call(res, 500)
            if (typeof nextRes.json === 'function') {
                nextRes.json(errorBody)
                return
            }
        }
        res.statusCode = 500
        res.end(JSON.stringify(errorBody))
    }
}
