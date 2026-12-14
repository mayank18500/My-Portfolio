import type {
    CodingStatsPayload,
    GitHubActivityEvent,
    GitHubContributionDay,
    GitHubStats,
    PlatformStats,
} from '../types/codingStats'

export const CODING_HANDLES = {
    leetcode: 'mayank18500',
    codechef: 'mayank18500',
    codeforces: 'mayank18500',
    github: 'mayank18500',
} as const

const CACHE_KEY = 'mayank_coding_stats_v3'
const CACHE_TTL_MS = 5 * 60 * 1000

function generateEmptyYearDays(): GitHubContributionDay[] {
    const days: GitHubContributionDay[] = []
    const now = new Date()
    const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    for (let i = 364; i >= 0; i--) {
        const d = new Date(end - i * 86400_000)
        days.push({
            date: d.toISOString().slice(0, 10),
            count: 0,
            level: 0,
        })
    }
    return days
}

export const FALLBACK_STATS: CodingStatsPayload = {
    fetchedAt: new Date().toISOString(),
    platforms: {
        leetcode: {
            id: 'leetcode',
            name: 'LeetCode',
            handle: CODING_HANDLES.leetcode,
            profileUrl: `https://leetcode.com/u/${CODING_HANDLES.leetcode}/`,
            rating: null,
            maxRating: null,
            rankLabel: 'Contest Rated',
            solved: 320,
            contests: null,
            breakdown: { label: 'Easy / Med / Hard' },
            dailyActivity: {},
            source: 'fallback',
        },
        codechef: {
            id: 'codechef',
            name: 'CodeChef',
            handle: CODING_HANDLES.codechef,
            profileUrl: `https://www.codechef.com/users/${CODING_HANDLES.codechef}`,
            rating: 1400,
            maxRating: 1400,
            rankLabel: '2★',
            solved: 120,
            contests: null,
            breakdown: { label: 'Competitive' },
            dailyActivity: {},
            source: 'fallback',
        },
        codeforces: {
            id: 'codeforces',
            name: 'Codeforces',
            handle: CODING_HANDLES.codeforces,
            profileUrl: `https://codeforces.com/profile/${CODING_HANDLES.codeforces}`,
            rating: null,
            maxRating: null,
            rankLabel: 'Best #410 (Div 2)',
            solved: 80,
            contests: null,
            breakdown: { label: '≤1100 / 1200–1500 / 1600+' },
            dailyActivity: {},
            source: 'fallback',
        },
    },
    github: {
        handle: CODING_HANDLES.github,
        profileUrl: `https://github.com/${CODING_HANDLES.github}`,
        publicRepos: 0,
        followers: 0,
        totalStars: 0,
        totalContributionsLastYear: 0,
        currentYearContributions: 0,
        currentStreak: 0,
        longestStreak: 0,
        activeDays: 0,
        contributions: generateEmptyYearDays(),
        topLanguages: [],
        recentEvents: [],
        source: 'fallback',
    },
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 6500): Promise<T | null> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) return null
        return (await res.json()) as T
    } catch {
        return null
    } finally {
        clearTimeout(timer)
    }
}

async function fetchClientCodeforces(): Promise<PlatformStats | null> {
    const handle = CODING_HANDLES.codeforces
    const [info, rating, status] = await Promise.all([
        fetchJsonWithTimeout<{
            status: string
            result?: Array<{ rating?: number; maxRating?: number; rank?: string }>
        }>(`https://codeforces.com/api/user.info?handles=${handle}`),
        fetchJsonWithTimeout<{
            status: string
            result?: Array<{ rank?: number }>
        }>(`https://codeforces.com/api/user.rating?handle=${handle}`),
        fetchJsonWithTimeout<{
            status: string
            result?: Array<{
                creationTimeSeconds?: number
                verdict?: string
                problem?: { contestId?: number; problemsetName?: string; index?: string; name?: string; rating?: number }
            }>
        }>(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=2500`),
    ])

    const user = info?.status === 'OK' ? info.result?.[0] : undefined
    if (!user && status?.status !== 'OK') return null

    const solvedKeys = new Set<string>()
    const dailyActivity: Record<string, number> = {}
    let easy = 0
    let medium = 0
    let hard = 0

    if (status?.status === 'OK' && Array.isArray(status.result)) {
        for (const sub of status.result) {
            if (sub.verdict !== 'OK') continue
            if (typeof sub.creationTimeSeconds === 'number') {
                const iso = new Date(sub.creationTimeSeconds * 1000).toISOString().slice(0, 10)
                dailyActivity[iso] = (dailyActivity[iso] ?? 0) + 1
            }
            const p = sub.problem
            if (!p) continue
            const key = `${p.contestId ?? p.problemsetName ?? 'ext'}:${p.index ?? ''}:${p.name ?? ''}`
            if (!solvedKeys.has(key)) {
                solvedKeys.add(key)
                const pr = p.rating ?? 1200
                if (pr <= 1100) easy += 1
                else if (pr <= 1500) medium += 1
                else hard += 1
            }
        }
    }

    const contests = rating?.status === 'OK' && Array.isArray(rating.result) ? rating.result.length : null
    const bestRank =
        rating?.status === 'OK' && Array.isArray(rating.result) && rating.result.length > 0
            ? Math.min(...rating.result.map((r) => r.rank ?? Infinity))
            : null

    const rankText = user?.rank ? `${user.rank[0].toUpperCase()}${user.rank.slice(1)}` : null
    return {
        id: 'codeforces',
        name: 'Codeforces',
        handle,
        profileUrl: `https://codeforces.com/profile/${handle}`,
        rating: typeof user?.rating === 'number' ? user.rating : null,
        maxRating: typeof user?.maxRating === 'number' ? user.maxRating : null,
        rankLabel:
            rankText && bestRank && Number.isFinite(bestRank)
                ? `${rankText} · Best #${bestRank}`
                : rankText ?? (bestRank && Number.isFinite(bestRank) ? `Best #${bestRank}` : null),
        solved: solvedKeys.size > 0 ? solvedKeys.size : null,
        contests,
        breakdown: { easy, medium, hard, label: '≤1100 / 1200–1500 / 1600+' },
        dailyActivity,
        source: 'live',
    }
}

async function fetchClientLeetCodeContest(handle: string): Promise<{
    rating: number | null
    maxRating: number | null
    contests: number | null
    rankLabel: string | null
}> {
    const [contest, history] = await Promise.all([
        fetchJsonWithTimeout<{
            contestRating?: number
            contestsAttended?: number
            contestTopPercentage?: number
        }>(`https://alfa-leetcode-api.onrender.com/${handle}/contest`, 9000),
        fetchJsonWithTimeout<{
            contestHistory?: Array<{ attended?: boolean; rating?: number }>
        }>(`https://alfa-leetcode-api.onrender.com/${handle}/contest/history`, 9000),
    ])

    const attendedRatings = Array.isArray(history?.contestHistory)
        ? history.contestHistory
              .filter((h) => h.attended && typeof h.rating === 'number')
              .map((h) => Math.round(h.rating as number))
        : []

    const rating =
        typeof contest?.contestRating === 'number'
            ? Math.round(contest.contestRating)
            : attendedRatings.length > 0
            ? attendedRatings[attendedRatings.length - 1]
            : null

    const maxRating =
        attendedRatings.length > 0
            ? Math.max(...attendedRatings, rating ?? 0)
            : rating

    const rankLabel =
        typeof contest?.contestTopPercentage === 'number'
            ? `Top ${contest.contestTopPercentage.toFixed(1)}%`
            : null

    return {
        rating,
        maxRating,
        contests: contest?.contestsAttended ?? (attendedRatings.length || null),
        rankLabel,
    }
}

async function fetchClientLeetCode(): Promise<PlatformStats | null> {
    const handle = CODING_HANDLES.leetcode
    const [data, contestInfo] = await Promise.all([
        fetchJsonWithTimeout<{
            totalSolved?: number
            easySolved?: number
            mediumSolved?: number
            hardSolved?: number
            ranking?: number
            submissionCalendar?: Record<string, number>
        }>(`https://leetcode-api-faisalshohag.vercel.app/${handle}`),
        fetchClientLeetCodeContest(handle),
    ])

    if (!data || typeof data.totalSolved !== 'number') return null

    const dailyActivity: Record<string, number> = {}
    if (data.submissionCalendar) {
        for (const [ts, count] of Object.entries(data.submissionCalendar)) {
            const epoch = Number(ts)
            if (Number.isFinite(epoch) && count > 0) {
                const iso = new Date(epoch * 1000).toISOString().slice(0, 10)
                dailyActivity[iso] = (dailyActivity[iso] ?? 0) + count
            }
        }
    }

    return {
        ...FALLBACK_STATS.platforms.leetcode,
        rating: contestInfo.rating,
        maxRating: contestInfo.maxRating,
        contests: contestInfo.contests,
        solved: data.totalSolved,
        rankLabel:
            contestInfo.rankLabel ??
            (data.ranking ? `Rank #${data.ranking.toLocaleString()}` : FALLBACK_STATS.platforms.leetcode.rankLabel),
        breakdown: {
            easy: data.easySolved ?? 0,
            medium: data.mediumSolved ?? 0,
            hard: data.hardSolved ?? 0,
            label: 'Easy / Med / Hard',
        },
        dailyActivity,
        source: 'live',
    }
}

async function fetchClientCodeChef(): Promise<PlatformStats | null> {
    const handle = CODING_HANDLES.codechef
    const data = await fetchJsonWithTimeout<{
        success?: boolean
        currentRating?: number
        highestRating?: number
        stars?: string
        globalRank?: number
        heatMap?: Array<{ date?: string; value?: number }>
        ratingData?: unknown[]
    }>(`https://codechef-api.vercel.app/handle/${handle}`)

    if (!data || data.success === false || typeof data.currentRating !== 'number') return null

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
        ...FALLBACK_STATS.platforms.codechef,
        rating: data.currentRating,
        maxRating: data.highestRating ?? data.currentRating,
        rankLabel: data.stars
            ? `${data.stars}${data.globalRank ? ` · Global #${data.globalRank.toLocaleString()}` : ''}`
            : FALLBACK_STATS.platforms.codechef.rankLabel,
        contests: Array.isArray(data.ratingData) ? data.ratingData.length : null,
        dailyActivity,
        source: 'live',
    }
}

async function fetchClientGitHub(): Promise<GitHubStats | null> {
    const handle = CODING_HANDLES.github
    const [user, repos, contrib, events] = await Promise.all([
        fetchJsonWithTimeout<{ public_repos?: number; followers?: number; avatar_url?: string }>(
            `https://api.github.com/users/${handle}`
        ),
        fetchJsonWithTimeout<Array<{ stargazers_count?: number; language?: string | null; fork?: boolean }>>(
            `https://api.github.com/users/${handle}/repos?per_page=100&sort=updated`
        ),
        fetchJsonWithTimeout<{
            total?: Record<string, number>
            contributions?: GitHubContributionDay[]
        }>(`https://github-contributions-api.jogruber.de/v4/${handle}?y=last`),
        fetchJsonWithTimeout<
            Array<{
                id?: string
                type?: string
                repo?: { name?: string }
                payload?: { size?: number; commits?: Array<{ message?: string }>; action?: string; ref_type?: string; ref?: string }
                created_at?: string
            }>
        >(`https://api.github.com/users/${handle}/events/public?per_page=8`),
    ])

    if (!user && !contrib) return null

    const contributions = Array.isArray(contrib?.contributions)
        ? contrib.contributions
        : generateEmptyYearDays()
    const totalLastYear = contributions.reduce((s, d) => s + (d.count ?? 0), 0)
    const yr = String(new Date().getUTCFullYear())

    let longestStreak = 0
    let running = 0
    let activeDays = 0
    for (const d of contributions) {
        if (d.count > 0) {
            activeDays += 1
            running += 1
            if (running > longestStreak) longestStreak = running
        } else {
            running = 0
        }
    }
    let currentStreak = 0
    for (let i = contributions.length - 1; i >= 0; i--) {
        if (contributions[i].count > 0) currentStreak += 1
        else if (i === contributions.length - 1) continue
        else break
    }

    const langCounts: Record<string, number> = {}
    if (Array.isArray(repos)) {
        for (const r of repos) {
            if (r.language && !r.fork) {
                langCounts[r.language] = (langCounts[r.language] ?? 0) + 1
            }
        }
    }
    const langTotal = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1
    const topLanguages = Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({
            name,
            count,
            percentage: Math.round((count / langTotal) * 100),
        }))

    const recentEvents: GitHubActivityEvent[] = Array.isArray(events)
        ? events.slice(0, 6).map((ev) => {
              const repo = ev.repo?.name ?? 'repo'
              const shortRepo = repo.includes('/') ? repo.split('/')[1] : repo
              const count = ev.payload?.size ?? ev.payload?.commits?.length ?? 1
              const msg = ev.payload?.commits?.[0]?.message?.split('\n')[0]
              const summary =
                  ev.type === 'PushEvent'
                      ? msg
                          ? `Pushed ${count} commit${count > 1 ? 's' : ''}: "${msg.slice(0, 52)}${msg.length > 52 ? '…' : ''}"`
                          : `Pushed ${count} commit${count > 1 ? 's' : ''} to ${shortRepo}`
                      : `${(ev.type ?? 'Activity').replace(/Event$/, '')} in ${shortRepo}`
              return {
                  id: ev.id ?? `${repo}-${ev.created_at}`,
                  type: (ev.type ?? 'Activity').replace(/Event$/, ''),
                  repo: shortRepo,
                  repoUrl: `https://github.com/${repo}`,
                  summary,
                  createdAt: ev.created_at ?? new Date().toISOString(),
              }
          })
        : []

    return {
        handle,
        profileUrl: `https://github.com/${handle}`,
        avatarUrl: user?.avatar_url,
        publicRepos: user?.public_repos ?? (Array.isArray(repos) ? repos.length : 0),
        followers: user?.followers ?? 0,
        totalStars: Array.isArray(repos)
            ? repos.reduce((s, r) => s + (r.stargazers_count ?? 0), 0)
            : 0,
        totalContributionsLastYear: totalLastYear,
        currentYearContributions: contrib?.total?.[yr] ?? totalLastYear,
        currentStreak,
        longestStreak,
        activeDays,
        contributions,
        topLanguages,
        recentEvents,
        source: 'live',
    }
}

export function getCachedCodingStats(): { data: CodingStatsPayload; isFresh: boolean } | null {
    try {
        const raw = localStorage.getItem(CACHE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as { savedAt: number; payload: CodingStatsPayload }
        if (!parsed?.payload?.platforms || !parsed?.payload?.github) return null
        return {
            data: parsed.payload,
            isFresh: Date.now() - parsed.savedAt < CACHE_TTL_MS,
        }
    } catch {
        return null
    }
}

function saveCachedCodingStats(payload: CodingStatsPayload) {
    try {
        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ savedAt: Date.now(), payload })
        )
    } catch {
        // ignore storage quota errors
    }
}

export async function fetchCodingStats(forceRefresh = false): Promise<CodingStatsPayload> {
    const apiUrl = forceRefresh ? '/api/coding-stats?refresh=1' : '/api/coding-stats'
    const serverRes = await fetchJsonWithTimeout<{
        fetchedAt?: string
        platforms?: {
            leetcode?: PlatformStats | null
            codechef?: PlatformStats | null
            codeforces?: PlatformStats | null
        }
        github?: GitHubStats | null
    }>(apiUrl, 9000)

    let leetcode = serverRes?.platforms?.leetcode ?? null
    let codechef = serverRes?.platforms?.codechef ?? null
    let codeforces = serverRes?.platforms?.codeforces ?? null
    let github = serverRes?.github ?? null

    // Fill any missing platform client-side via CORS-friendly endpoints
    const missingTasks: Array<Promise<void>> = []
    if (!leetcode) {
        missingTasks.push(
            fetchClientLeetCode().then((d) => {
                if (d) leetcode = d
            })
        )
    } else if (leetcode.rating === null || leetcode.maxRating === null) {
        missingTasks.push(
            fetchClientLeetCodeContest(CODING_HANDLES.leetcode).then((c) => {
                if (leetcode && (c.rating !== null || c.maxRating !== null)) {
                    leetcode = {
                        ...leetcode,
                        rating: c.rating ?? leetcode.rating,
                        maxRating: c.maxRating ?? leetcode.maxRating,
                        contests: c.contests ?? leetcode.contests,
                        rankLabel: c.rankLabel ?? leetcode.rankLabel,
                    }
                }
            })
        )
    }
    if (!codechef) {
        missingTasks.push(
            fetchClientCodeChef().then((d) => {
                if (d) codechef = d
            })
        )
    }
    if (!codeforces) {
        missingTasks.push(
            fetchClientCodeforces().then((d) => {
                if (d) codeforces = d
            })
        )
    }
    if (!github) {
        missingTasks.push(
            fetchClientGitHub().then((d) => {
                if (d) github = d
            })
        )
    }

    if (missingTasks.length > 0) {
        await Promise.all(missingTasks)
    }

    const cached = getCachedCodingStats()?.data
    const merged: CodingStatsPayload = {
        fetchedAt: serverRes?.fetchedAt ?? new Date().toISOString(),
        platforms: {
            leetcode: leetcode ?? cached?.platforms.leetcode ?? FALLBACK_STATS.platforms.leetcode,
            codechef: codechef ?? cached?.platforms.codechef ?? FALLBACK_STATS.platforms.codechef,
            codeforces:
                codeforces ?? cached?.platforms.codeforces ?? FALLBACK_STATS.platforms.codeforces,
        },
        github: github ?? cached?.github ?? FALLBACK_STATS.github,
    }

    saveCachedCodingStats(merged)
    return merged
}

export type MatrixMode = 'combined' | 'dsa' | 'github'

export interface MatrixCell {
    date: string
    total: number
    level: 0 | 1 | 2 | 3 | 4
    github: number
    leetcode: number
    codechef: number
    codeforces: number
    isFuture?: boolean
}

export interface MatrixSummary {
    weeks: MatrixCell[][]
    monthLabels: Array<{ weekIndex: number; label: string }>
    totalCount: number
    activeDays: number
    currentStreak: number
    longestStreak: number
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function computeLevel(count: number): 0 | 1 | 2 | 3 | 4 {
    if (count <= 0) return 0
    if (count <= 2) return 1
    if (count <= 5) return 2
    if (count <= 9) return 3
    return 4
}

export function buildMatrixGrid(payload: CodingStatsPayload, mode: MatrixMode): MatrixSummary {
    const ghMap: Record<string, number> = {}
    for (const day of payload.github.contributions) {
        ghMap[day.date] = (ghMap[day.date] ?? 0) + (day.count ?? 0)
    }

    const lcMap = payload.platforms.leetcode.dailyActivity
    const ccMap = payload.platforms.codechef.dailyActivity
    const cfMap = payload.platforms.codeforces.dailyActivity

    const now = new Date()
    const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    const todayIso = todayUtc.toISOString().slice(0, 10)

    // Align grid start to Sunday 52 weeks ago so columns are clean Sun..Sat weeks
    const endDow = todayUtc.getUTCDay() // 0 = Sun
    const endSaturday = new Date(todayUtc.getTime() + (6 - endDow) * 86400_000)
    const startSunday = new Date(endSaturday.getTime() - (53 * 7 - 1) * 86400_000)

    const weeks: MatrixCell[][] = []
    const monthLabels: Array<{ weekIndex: number; label: string }> = []
    let lastMonth = -1

    const flatDays: MatrixCell[] = []

    for (let w = 0; w < 53; w++) {
        const week: MatrixCell[] = []
        for (let d = 0; d < 7; d++) {
            const cur = new Date(startSunday.getTime() + (w * 7 + d) * 86400_000)
            const iso = cur.toISOString().slice(0, 10)
            const isFuture = iso > todayIso

            if (d === 0 && !isFuture) {
                const m = cur.getUTCMonth()
                if (m !== lastMonth && w > 0) {
                    monthLabels.push({ weekIndex: w, label: MONTH_NAMES[m] })
                    lastMonth = m
                } else if (w === 0) {
                    lastMonth = m
                }
            }

            const gh = isFuture ? 0 : ghMap[iso] ?? 0
            const lc = isFuture ? 0 : lcMap[iso] ?? 0
            const cc = isFuture ? 0 : ccMap[iso] ?? 0
            const cf = isFuture ? 0 : cfMap[iso] ?? 0

            const total =
                mode === 'combined'
                    ? gh + lc + cc + cf
                    : mode === 'dsa'
                    ? lc + cc + cf
                    : gh

            const cell: MatrixCell = {
                date: iso,
                total,
                level: isFuture ? 0 : computeLevel(total),
                github: gh,
                leetcode: lc,
                codechef: cc,
                codeforces: cf,
                isFuture,
            }
            week.push(cell)
            if (!isFuture) flatDays.push(cell)
        }
        weeks.push(week)
    }

    let totalCount = 0
    let activeDays = 0
    let longestStreak = 0
    let running = 0
    for (const day of flatDays) {
        totalCount += day.total
        if (day.total > 0) {
            activeDays += 1
            running += 1
            if (running > longestStreak) longestStreak = running
        } else {
            running = 0
        }
    }

    let currentStreak = 0
    for (let i = flatDays.length - 1; i >= 0; i--) {
        if (flatDays[i].total > 0) currentStreak += 1
        else if (i === flatDays.length - 1) continue
        else break
    }

    return {
        weeks,
        monthLabels,
        totalCount,
        activeDays,
        currentStreak,
        longestStreak,
    }
}
