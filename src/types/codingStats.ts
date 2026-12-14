export type PlatformId = 'leetcode' | 'codechef' | 'codeforces'

export interface PlatformBreakdown {
    easy?: number
    medium?: number
    hard?: number
    label?: string
}

export interface PlatformStats {
    id: PlatformId
    name: string
    handle: string
    profileUrl: string
    rating: number | null
    maxRating: number | null
    rankLabel: string | null
    solved: number | null
    contests: number | null
    breakdown: PlatformBreakdown
    dailyActivity: Record<string, number> // YYYY-MM-DD -> count
    source: 'live' | 'fallback'
}

export interface GitHubContributionDay {
    date: string // YYYY-MM-DD
    count: number
    level: 0 | 1 | 2 | 3 | 4
}

export interface GitHubLanguageStat {
    name: string
    count: number
    percentage: number
}

export interface GitHubActivityEvent {
    id: string
    type: string
    repo: string
    repoUrl: string
    summary: string
    createdAt: string
}

export interface GitHubStats {
    handle: string
    profileUrl: string
    avatarUrl?: string
    publicRepos: number
    followers: number
    totalStars: number
    totalContributionsLastYear: number
    currentYearContributions: number
    currentStreak: number
    longestStreak: number
    activeDays: number
    contributions: GitHubContributionDay[]
    topLanguages: GitHubLanguageStat[]
    recentEvents: GitHubActivityEvent[]
    source: 'live' | 'fallback'
}

export interface CodingStatsPayload {
    fetchedAt: string
    platforms: {
        leetcode: PlatformStats
        codechef: PlatformStats
        codeforces: PlatformStats
    }
    github: GitHubStats
}
