import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import {
    Activity,
    Code2,
    ExternalLink,
    Flame,
    GitBranch,
    GitCommit,
    Github,
    RefreshCw,
    Star,
    Trophy,
} from 'lucide-react'
import {
    buildMatrixGrid,
    FALLBACK_STATS,
    fetchCodingStats,
    getCachedCodingStats,
    type MatrixCell,
    type MatrixSummary,
} from '../services/codingStats'
import type { CodingStatsPayload, PlatformStats } from '../types/codingStats'

function useAnimatedNumber(target: number, durationMs = 650): number {
    const [display, setDisplay] = useState(target)
    const prevRef = useRef(target)

    useEffect(() => {
        const start = prevRef.current
        const diff = target - start
        if (diff === 0) return

        let raf = 0
        const startTime = performance.now()
        const tick = (now: number) => {
            const t = Math.min(1, (now - startTime) / durationMs)
            const eased = 1 - Math.pow(1 - t, 3)
            setDisplay(Math.round(start + diff * eased))
            if (t < 1) {
                raf = requestAnimationFrame(tick)
            } else {
                prevRef.current = target
            }
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [target, durationMs])

    return display
}

function formatRelativeTime(iso: string): string {
    const ts = Date.parse(iso)
    if (Number.isNaN(ts)) return 'recently'
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
    if (diffSec < 60) return 'just now'
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
    return `${Math.floor(diffSec / 86400)}d ago`
}

function formatReadableDate(iso: string): string {
    const [y, m, d] = iso.split('-').map(Number)
    if (!y || !m || !d) return iso
    const dt = new Date(Date.UTC(y, m - 1, d))
    return dt.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    })
}

const PLATFORM_ACCENTS: Record<PlatformStats['id'], { color: string; tag: string }> = {
    leetcode: { color: '#e09840', tag: 'LC' },
    codechef: { color: '#a0522d', tag: 'CC' },
    codeforces: { color: '#3d7a6a', tag: 'CF' },
}

const LANG_COLORS: Record<string, string> = {
    TypeScript: '#3178c6',
    JavaScript: '#d4a017',
    Python: '#3d7a6a',
    'C++': '#c8762a',
    C: '#8b5e3c',
    Java: '#a0522d',
    HTML: '#c0693a',
    CSS: '#7c3aed',
}

interface FluidHeatmapProps {
    matrix: MatrixSummary
    hoveredCell: MatrixCell | null
    onHoverCell: (cell: MatrixCell | null) => void
    renderTooltipText: (cell: MatrixCell) => string
    renderInspector: (cell: MatrixCell) => string
    defaultHint: string
}

function FluidHeatmap({
    matrix,
    hoveredCell,
    onHoverCell,
    renderTooltipText,
    renderInspector,
    defaultHint,
}: FluidHeatmapProps) {
    return (
        <div>
            <div className="matrix-heatmap-scroll">
                <div style={{ minWidth: '680px' }}>
                    {/* Month Labels */}
                    <div
                        style={{
                            position: 'relative',
                            marginLeft: '32px',
                            marginBottom: '6px',
                            height: '15px',
                        }}
                    >
                        {matrix.monthLabels.map((m) => (
                            <span
                                key={`${m.label}-${m.weekIndex}`}
                                style={{
                                    position: 'absolute',
                                    left: `${(m.weekIndex / matrix.weeks.length) * 100}%`,
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.66rem',
                                    color: 'var(--text-muted)',
                                }}
                            >
                                {m.label}
                            </span>
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: '6px', alignItems: 'stretch' }}>
                        {/* Day-of-week labels */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateRows: 'repeat(7, 1fr)',
                                gap: '3px',
                                width: '26px',
                                flexShrink: 0,
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.62rem',
                                color: 'var(--text-muted)',
                                alignItems: 'center',
                            }}
                        >
                            <span />
                            <span>Mon</span>
                            <span />
                            <span>Wed</span>
                            <span />
                            <span>Fri</span>
                            <span />
                        </div>

                        {/* 53 Week Columns (full-width fluid grid) */}
                        <div
                            style={{
                                flex: 1,
                                display: 'grid',
                                gridTemplateColumns: `repeat(${matrix.weeks.length}, minmax(0, 1fr))`,
                                gap: '3px',
                            }}
                        >
                            {matrix.weeks.map((week, wIdx) => (
                                <div
                                    key={wIdx}
                                    style={{
                                        display: 'grid',
                                        gridTemplateRows: 'repeat(7, minmax(0, 1fr))',
                                        gap: '3px',
                                    }}
                                >
                                    {week.map((cell) => (
                                        <div
                                            key={cell.date}
                                            onMouseEnter={() => !cell.isFuture && onHoverCell(cell)}
                                            onFocus={() => !cell.isFuture && onHoverCell(cell)}
                                            onMouseLeave={() => onHoverCell(null)}
                                            tabIndex={cell.isFuture ? -1 : 0}
                                            title={cell.isFuture ? '' : renderTooltipText(cell)}
                                            className={`matrix-cell-fluid matrix-level-${cell.level}`}
                                            style={{
                                                opacity: cell.isFuture ? 0.15 : 1,
                                                pointerEvents: cell.isFuture ? 'none' : 'auto',
                                            }}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Inspector & Legend */}
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    marginTop: '0.85rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    color: 'var(--text-secondary)',
                }}
            >
                <div style={{ minHeight: '1.1rem' }}>
                    {hoveredCell ? (
                        <span>
                            <strong style={{ color: 'var(--amber)' }}>
                                {formatReadableDate(hoveredCell.date)}
                            </strong>
                            {' — '}
                            {renderInspector(hoveredCell)}
                        </span>
                    ) : (
                        <span style={{ color: 'var(--text-muted)' }}>{defaultHint}</span>
                    )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                    <span style={{ marginRight: '2px' }}>Less</span>
                    {[0, 1, 2, 3, 4].map((lvl) => (
                        <span
                            key={lvl}
                            className={`matrix-cell matrix-level-${lvl}`}
                            style={{ width: '9px', height: '9px', cursor: 'default' }}
                        />
                    ))}
                    <span style={{ marginLeft: '2px' }}>More</span>
                </div>
            </div>
        </div>
    )
}

export default function CodingMatrix() {
    const sectionRef = useRef<HTMLDivElement>(null)
    const inView = useInView(sectionRef, { once: true, margin: '-80px' })

    const [stats, setStats] = useState<CodingStatsPayload>(() => {
        return getCachedCodingStats()?.data ?? FALLBACK_STATS
    })
    const [loading, setLoading] = useState<boolean>(() => !(getCachedCodingStats()?.isFresh))
    const [refreshing, setRefreshing] = useState<boolean>(false)
    const [hoveredDsaCell, setHoveredDsaCell] = useState<MatrixCell | null>(null)
    const [hoveredGhCell, setHoveredGhCell] = useState<MatrixCell | null>(null)

    const loadStats = useCallback(async (force = false) => {
        if (force) setRefreshing(true)
        else setLoading(true)
        try {
            const fresh = await fetchCodingStats(force)
            setStats(fresh)
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        const cached = getCachedCodingStats()
        if (cached?.isFresh) return
        void loadStats(false)
    }, [loadStats])

    const platformList = useMemo(
        () => [
            stats.platforms.leetcode,
            stats.platforms.codechef,
            stats.platforms.codeforces,
        ],
        [stats.platforms]
    )

    const totalSolved = useMemo(
        () => platformList.reduce((sum, p) => sum + (p.solved ?? 0), 0),
        [platformList]
    )

    const totalContests = useMemo(
        () => platformList.reduce((sum, p) => sum + (p.contests ?? 0), 0),
        [platformList]
    )

    const peakRating = useMemo(() => {
        const vals = platformList
            .flatMap((p) => [p.rating, p.maxRating])
            .filter((v): v is number => typeof v === 'number')
        return vals.length > 0 ? Math.max(...vals) : 0
    }, [platformList])

    const liveCount = useMemo(() => {
        const cpLive = platformList.filter((p) => p.source === 'live').length
        const ghLive = stats.github.source === 'live' ? 1 : 0
        return cpLive + ghLive
    }, [platformList, stats.github.source])

    const dsaMatrix = useMemo(() => buildMatrixGrid(stats, 'dsa'), [stats])
    const githubMatrix = useMemo(() => buildMatrixGrid(stats, 'github'), [stats])

    const animatedSolved = useAnimatedNumber(totalSolved)
    const animatedContrib = useAnimatedNumber(stats.github.totalContributionsLastYear)
    const animatedPeak = useAnimatedNumber(peakRating)
    const animatedRepos = useAnimatedNumber(stats.github.publicRepos)

    return (
        <section
            id="coding-matrix"
            className="about-section-container"
            style={{
                padding: '6.5rem 0',
                position: 'relative',
                borderTop: '1px solid var(--border)',
                borderBottom: '1px solid var(--border)',
            }}
        >
            <div className="section-wrapper" ref={sectionRef} style={{ position: 'relative', zIndex: 2 }}>
                {/* Header + Live Sync Pill */}
                <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: '1.5rem',
                        marginBottom: '2.75rem',
                    }}
                >
                    <div>
                        <p className="section-label" style={{ marginBottom: '0.5rem' }}>
                            06. live telemetry
                        </p>
                        <div className="section-divider" style={{ maxWidth: '240px' }} />
                        <h2
                            className="heading-lg"
                            style={{
                                color: 'var(--brown-dark)',
                                fontStyle: 'italic',
                                marginTop: '0.75rem',
                            }}
                        >
                            Coding Matrix &amp; GitHub
                        </h2>
                        <p
                            style={{
                                fontFamily: 'var(--font-body)',
                                fontSize: '0.95rem',
                                color: 'var(--text-muted)',
                                marginTop: '0.5rem',
                                maxWidth: '640px',
                                lineHeight: 1.6,
                            }}
                        >
                            Combined problem counts &amp; ratings across{' '}
                            <strong style={{ color: 'var(--text-secondary)' }}>LeetCode</strong>,{' '}
                            <strong style={{ color: 'var(--text-secondary)' }}>CodeChef</strong>, and{' '}
                            <strong style={{ color: 'var(--text-secondary)' }}>Codeforces</strong> alongside live{' '}
                            <strong style={{ color: 'var(--text-secondary)' }}>GitHub</strong> contribution activity.
                        </p>
                    </div>

                    {/* Live indicator & manual sync */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <div
                            className="matrix-card"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.55rem',
                                padding: '0.5rem 0.9rem',
                                borderRadius: '999px',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.72rem',
                                color: 'var(--text-secondary)',
                            }}
                        >
                            <span
                                className="live-pulse-dot"
                                style={{ background: liveCount > 0 ? '#22c55e' : '#f59e0b' }}
                            />
                            <span>
                                {loading
                                    ? 'SYNCING...'
                                    : `${liveCount}/4 LIVE · ${formatRelativeTime(stats.fetchedAt)}`}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => void loadStats(true)}
                            disabled={refreshing}
                            aria-label="Refresh coding stats"
                            className="matrix-tab-btn"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                                padding: '0.5rem 0.95rem',
                            }}
                        >
                            <RefreshCw size={13} className={refreshing ? 'spin-anim' : ''} />
                            {refreshing ? 'Syncing' : 'Refresh'}
                        </button>
                    </div>
                </motion.div>

                {/* Top 4 Combined KPI Cards */}
                <div className="responsive-four-column-grid" style={{ marginBottom: '1.75rem' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.08, duration: 0.55 }}
                        className="matrix-card"
                        style={{ padding: '1.35rem 1.4rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                            <span className="section-label" style={{ fontSize: '0.66rem', letterSpacing: '0.16em' }}>
                                Combined DSA Solved
                            </span>
                            <Code2 size={16} style={{ color: 'var(--amber)' }} />
                        </div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.15rem', fontWeight: 800, color: 'var(--brown-dark)', lineHeight: 1.1 }}>
                            {animatedSolved.toLocaleString()}
                        </div>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
                            LC {stats.platforms.leetcode.solved ?? '—'} + CC {stats.platforms.codechef.solved ?? '—'} + CF {stats.platforms.codeforces.solved ?? '—'}
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.14, duration: 0.55 }}
                        className="matrix-card"
                        style={{ padding: '1.35rem 1.4rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                            <span className="section-label" style={{ fontSize: '0.66rem', letterSpacing: '0.16em' }}>
                                Peak CP Rating
                            </span>
                            <Trophy size={16} style={{ color: 'var(--amber)' }} />
                        </div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.15rem', fontWeight: 800, color: 'var(--brown-dark)', lineHeight: 1.1 }}>
                            {animatedPeak > 0 ? animatedPeak : '—'}
                        </div>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
                            LC {stats.platforms.leetcode.rating ?? '—'} · CC {stats.platforms.codechef.rating ?? '—'} · CF {stats.platforms.codeforces.rating ?? '—'}
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.2, duration: 0.55 }}
                        className="matrix-card"
                        style={{ padding: '1.35rem 1.4rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                            <span className="section-label" style={{ fontSize: '0.66rem', letterSpacing: '0.16em' }}>
                                GitHub Contribs (1Y)
                            </span>
                            <Github size={16} style={{ color: 'var(--amber)' }} />
                        </div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.15rem', fontWeight: 800, color: 'var(--brown-dark)', lineHeight: 1.1 }}>
                            {animatedContrib.toLocaleString()}
                        </div>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
                            Streak: {stats.github.currentStreak}d · Best: {stats.github.longestStreak}d
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.26, duration: 0.55 }}
                        className="matrix-card"
                        style={{ padding: '1.35rem 1.4rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                            <span className="section-label" style={{ fontSize: '0.66rem', letterSpacing: '0.16em' }}>
                                Repos &amp; Contests
                            </span>
                            <Flame size={16} style={{ color: 'var(--amber)' }} />
                        </div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.15rem', fontWeight: 800, color: 'var(--brown-dark)', lineHeight: 1.1 }}>
                            {animatedRepos} <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>repos</span>
                        </div>
                        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
                            {stats.github.totalStars} stars · {totalContests > 0 ? `${totalContests} contests` : 'Active coder'}
                        </p>
                    </motion.div>
                </div>

                {/* 3-Platform Competitive Matrix */}
                <div className="matrix-three-grid" style={{ marginBottom: '1.75rem' }}>
                    {platformList.map((platform, idx) => {
                        const accent = PLATFORM_ACCENTS[platform.id]
                        const solved = platform.solved ?? 0
                        const sharePct = totalSolved > 0 ? Math.round((solved / totalSolved) * 100) : 0
                        const easy = platform.breakdown.easy ?? 0
                        const med = platform.breakdown.medium ?? 0
                        const hard = platform.breakdown.hard ?? 0
                        const breakdownSum = easy + med + hard

                        return (
                            <motion.div
                                key={platform.id}
                                initial={{ opacity: 0, y: 26 }}
                                animate={inView ? { opacity: 1, y: 0 } : {}}
                                transition={{ delay: 0.12 + idx * 0.08, duration: 0.6 }}
                                className="matrix-card"
                                style={{ padding: '1.5rem' }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1.1rem' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span
                                                style={{
                                                    width: '10px',
                                                    height: '10px',
                                                    borderRadius: '50%',
                                                    background: accent.color,
                                                    display: 'inline-block',
                                                }}
                                            />
                                            <h3
                                                style={{
                                                    fontFamily: 'var(--font-display)',
                                                    fontStyle: 'italic',
                                                    fontSize: '1.35rem',
                                                    fontWeight: 800,
                                                    color: 'var(--brown-dark)',
                                                }}
                                            >
                                                {platform.name}
                                            </h3>
                                        </div>
                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                                            @{platform.handle}
                                        </span>
                                    </div>

                                    <a
                                        href={platform.profileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '0.3rem',
                                            fontFamily: 'var(--font-mono)',
                                            fontSize: '0.7rem',
                                            color: 'var(--amber)',
                                            textDecoration: 'none',
                                            padding: '0.28rem 0.6rem',
                                            border: '1px solid var(--border-amber)',
                                            borderRadius: '999px',
                                        }}
                                    >
                                        Profile <ExternalLink size={11} />
                                    </a>
                                </div>

                                <div
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '1fr 1fr',
                                        gap: '0.75rem',
                                        padding: '0.85rem',
                                        borderRadius: '8px',
                                        background: 'var(--amber-pale)',
                                        border: '1px solid var(--border)',
                                        marginBottom: '1rem',
                                    }}
                                >
                                    <div>
                                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                            Current Rating
                                        </div>
                                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                            {platform.rating ?? 'Unrated'}
                                        </div>
                                        {platform.maxRating && (
                                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                                                Highest: {platform.maxRating}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                            Questions
                                        </div>
                                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                            {platform.solved !== null ? platform.solved : '—'}
                                        </div>
                                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                                            {sharePct}% of total
                                        </div>
                                    </div>
                                </div>

                                {breakdownSum > 0 ? (
                                    <div style={{ marginBottom: '0.85rem' }}>
                                        <div
                                            style={{
                                                display: 'flex',
                                                height: '7px',
                                                borderRadius: '999px',
                                                overflow: 'hidden',
                                                background: 'var(--border)',
                                                marginBottom: '0.45rem',
                                            }}
                                        >
                                            <div style={{ width: `${(easy / breakdownSum) * 100}%`, background: '#3d7a6a' }} title={`Easy: ${easy}`} />
                                            <div style={{ width: `${(med / breakdownSum) * 100}%`, background: '#e09840' }} title={`Medium: ${med}`} />
                                            <div style={{ width: `${(hard / breakdownSum) * 100}%`, background: '#a0522d' }} title={`Hard: ${hard}`} />
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                                            <span>E: {easy}</span>
                                            <span>M: {med}</span>
                                            <span>H: {hard}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ marginBottom: '0.85rem', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                        {platform.breakdown.label}
                                    </div>
                                )}

                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        paddingTop: '0.7rem',
                                        borderTop: '1px solid var(--border)',
                                        fontFamily: 'var(--font-mono)',
                                        fontSize: '0.68rem',
                                        color: 'var(--text-secondary)',
                                    }}
                                >
                                    <span>{platform.rankLabel ?? 'Active Competitor'}</span>
                                    <span style={{ color: platform.source === 'live' ? '#22c55e' : 'var(--text-muted)' }}>
                                        {platform.source === 'live' ? '● Live' : '○ Baseline'}
                                    </span>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>

                {/* Two Full-Width Stacked Matrices: DSA (3 Platforms Combined) + GitHub */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '1.75rem' }}>
                    {/* Top Matrix: DSA Activity + Combined Questions Solved */}
                    <motion.div
                        initial={{ opacity: 0, y: 28 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.22, duration: 0.6 }}
                        className="matrix-card"
                        style={{ padding: '1.65rem', minWidth: 0 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.9rem' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                    <Activity size={16} style={{ color: 'var(--amber)' }} />
                                    <h3 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.3rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                        DSA Activity Matrix
                                    </h3>
                                </div>
                                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.69rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                                    {dsaMatrix.totalCount.toLocaleString()} submissions · {dsaMatrix.activeDays} active days · {dsaMatrix.currentStreak}d streak
                                </p>
                            </div>
                            <span
                                style={{
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: '999px',
                                    background: 'var(--amber-pale)',
                                    border: '1px solid var(--border-amber)',
                                    color: 'var(--amber)',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                3 Platforms
                            </span>
                        </div>

                        {/* Combined Questions Solved Breakdown Bar */}
                        <div
                            style={{
                                padding: '0.75rem 0.9rem',
                                borderRadius: '8px',
                                background: 'var(--amber-pale)',
                                border: '1px solid var(--border)',
                                marginBottom: '1rem',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.67rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    Combined Solved (LC + CC + CF)
                                </span>
                                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                    {animatedSolved.toLocaleString()} Qs
                                </span>
                            </div>

                            <div style={{ display: 'flex', height: '7px', borderRadius: '999px', overflow: 'hidden', background: 'var(--border)', marginBottom: '0.45rem' }}>
                                {platformList.map((p) => {
                                    const pct = totalSolved > 0 ? ((p.solved ?? 0) / totalSolved) * 100 : 0
                                    return (
                                        <div
                                            key={p.id}
                                            style={{ width: `${pct}%`, background: PLATFORM_ACCENTS[p.id].color }}
                                            title={`${p.name}: ${p.solved ?? 0}`}
                                        />
                                    )
                                })}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--text-secondary)' }}>
                                {platformList.map((p) => (
                                    <span key={p.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: PLATFORM_ACCENTS[p.id].color }} />
                                        {p.name}: <strong>{p.solved ?? '—'}</strong>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <FluidHeatmap
                            matrix={dsaMatrix}
                            hoveredCell={hoveredDsaCell}
                            onHoverCell={setHoveredDsaCell}
                            renderTooltipText={(c) =>
                                `${c.date}: ${c.total} DSA (LC ${c.leetcode}, CC ${c.codechef}, CF ${c.codeforces})`
                            }
                            renderInspector={(c) =>
                                `${c.total} DSA (LC: ${c.leetcode} · CC: ${c.codechef} · CF: ${c.codeforces})`
                            }
                            defaultHint="Hover any cell to inspect LeetCode + CodeChef + Codeforces"
                        />
                    </motion.div>

                    {/* Bottom Matrix: GitHub Contributions */}
                    <motion.div
                        initial={{ opacity: 0, y: 28 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.28, duration: 0.6 }}
                        className="matrix-card"
                        style={{ padding: '1.65rem', minWidth: 0 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.9rem' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                    <Github size={16} style={{ color: 'var(--amber)' }} />
                                    <h3 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.3rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                        GitHub Matrix
                                    </h3>
                                </div>
                                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.69rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                                    {stats.github.totalContributionsLastYear.toLocaleString()} contributions · {githubMatrix.activeDays} active days · {githubMatrix.longestStreak}d best
                                </p>
                            </div>
                            <a
                                href={stats.github.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.68rem',
                                    color: 'var(--amber)',
                                    textDecoration: 'none',
                                    padding: '0.25rem 0.6rem',
                                    border: '1px solid var(--border-amber)',
                                    borderRadius: '999px',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                @{stats.github.handle} <ExternalLink size={11} />
                            </a>
                        </div>

                        {/* GitHub Contribution Summary Banner */}
                        <div
                            style={{
                                padding: '0.75rem 0.9rem',
                                borderRadius: '8px',
                                background: 'var(--amber-pale)',
                                border: '1px solid var(--border)',
                                marginBottom: '1rem',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.67rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    Last 365 Days Contributions
                                </span>
                                <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                    {animatedContrib.toLocaleString()} commits &amp; PRs
                                </span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--text-secondary)', paddingTop: '0.25rem' }}>
                                <span>Current Streak: <strong>{stats.github.currentStreak}d</strong></span>
                                <span>Longest Streak: <strong>{stats.github.longestStreak}d</strong></span>
                                <span>Public Repos: <strong>{stats.github.publicRepos}</strong></span>
                            </div>
                        </div>

                        <FluidHeatmap
                            matrix={githubMatrix}
                            hoveredCell={hoveredGhCell}
                            onHoverCell={setHoveredGhCell}
                            renderTooltipText={(c) => `${c.date}: ${c.github} GitHub contributions`}
                            renderInspector={(c) => `${c.github} GitHub contribution${c.github === 1 ? '' : 's'}`}
                            defaultHint="Hover any cell to inspect daily GitHub contributions"
                        />
                    </motion.div>
                </div>

                {/* GitHub Overview + Real-Time Activity Feed */}
                <div className="matrix-two-grid">
                    {/* GitHub Stats & Languages */}
                    <motion.div
                        initial={{ opacity: 0, y: 26 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="matrix-card"
                        style={{ padding: '1.5rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                {stats.github.avatarUrl ? (
                                    <img
                                        src={stats.github.avatarUrl}
                                        alt={stats.github.handle}
                                        style={{
                                            width: '42px',
                                            height: '42px',
                                            borderRadius: '50%',
                                            border: '2px solid var(--amber)',
                                            objectFit: 'cover',
                                        }}
                                    />
                                ) : (
                                    <div
                                        style={{
                                            width: '42px',
                                            height: '42px',
                                            borderRadius: '50%',
                                            background: 'var(--amber-pale)',
                                            border: '1px solid var(--border-amber)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Github size={20} style={{ color: 'var(--amber)' }} />
                                    </div>
                                )}
                                <div>
                                    <h3 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.25rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                        GitHub Telemetry
                                    </h3>
                                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                        @{stats.github.handle} · {stats.github.followers} followers
                                    </span>
                                </div>
                            </div>

                            <a
                                href={stats.github.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.3rem',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.7rem',
                                    color: 'var(--amber)',
                                    textDecoration: 'none',
                                    padding: '0.28rem 0.6rem',
                                    border: '1px solid var(--border-amber)',
                                    borderRadius: '999px',
                                }}
                            >
                                GitHub <ExternalLink size={11} />
                            </a>
                        </div>

                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gap: '0.65rem',
                                marginBottom: '1.2rem',
                            }}
                        >
                            <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'var(--amber-pale)', border: '1px solid var(--border)' }}>
                                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                    365d Contribs
                                </div>
                                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                    {stats.github.totalContributionsLastYear.toLocaleString()}
                                </div>
                            </div>
                            <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'var(--amber-pale)', border: '1px solid var(--border)' }}>
                                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                    Public Repos
                                </div>
                                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                    {stats.github.publicRepos}
                                </div>
                            </div>
                            <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'var(--amber-pale)', border: '1px solid var(--border)' }}>
                                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                                    Total Stars
                                </div>
                                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--brown-dark)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    {stats.github.totalStars} <Star size={13} style={{ color: 'var(--amber)' }} />
                                </div>
                            </div>
                        </div>

                        <div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
                                Top Repository Languages
                            </div>
                            {stats.github.topLanguages.length > 0 ? (
                                <>
                                    <div style={{ display: 'flex', height: '8px', borderRadius: '999px', overflow: 'hidden', background: 'var(--border)', marginBottom: '0.65rem' }}>
                                        {stats.github.topLanguages.map((lang) => (
                                            <div
                                                key={lang.name}
                                                style={{
                                                    width: `${lang.percentage}%`,
                                                    background: LANG_COLORS[lang.name] ?? 'var(--amber)',
                                                }}
                                                title={`${lang.name}: ${lang.percentage}%`}
                                            />
                                        ))}
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem 1rem' }}>
                                        {stats.github.topLanguages.map((lang) => (
                                            <span
                                                key={lang.name}
                                                style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.35rem',
                                                    fontFamily: 'var(--font-mono)',
                                                    fontSize: '0.7rem',
                                                    color: 'var(--text-secondary)',
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        background: LANG_COLORS[lang.name] ?? 'var(--amber)',
                                                    }}
                                                />
                                                {lang.name} {lang.percentage}%
                                            </span>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                    Language breakdown loads when GitHub API is synced.
                                </p>
                            )}
                        </div>
                    </motion.div>

                    {/* Recent GitHub Activity Feed */}
                    <motion.div
                        initial={{ opacity: 0, y: 26 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.36, duration: 0.6 }}
                        className="matrix-card"
                        style={{ padding: '1.5rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <GitBranch size={17} style={{ color: 'var(--amber)' }} />
                                <h3 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.25rem', fontWeight: 800, color: 'var(--brown-dark)' }}>
                                    Recent GitHub Activity
                                </h3>
                            </div>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                                {stats.github.activeDays} active days / yr
                            </span>
                        </div>

                        {stats.github.recentEvents.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                {stats.github.recentEvents.map((ev) => (
                                    <a
                                        key={ev.id}
                                        href={ev.repoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            justifyContent: 'space-between',
                                            gap: '0.75rem',
                                            padding: '0.68rem 0.85rem',
                                            borderRadius: '8px',
                                            background: 'var(--amber-pale)',
                                            border: '1px solid var(--border)',
                                            textDecoration: 'none',
                                            transition: 'border-color 0.2s ease',
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', minWidth: 0 }}>
                                            <GitCommit size={15} style={{ color: 'var(--amber)', marginTop: '2px', flexShrink: 0 }} />
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                                                    {ev.summary}
                                                </div>
                                                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.67rem', color: 'var(--text-muted)', marginTop: '0.18rem' }}>
                                                    {ev.repo} · {ev.type}
                                                </div>
                                            </div>
                                        </div>
                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--amber)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                                            {formatRelativeTime(ev.createdAt)}
                                        </span>
                                    </a>
                                ))}
                            </div>
                        ) : (
                            <div
                                style={{
                                    padding: '2rem 1rem',
                                    textAlign: 'center',
                                    borderRadius: '8px',
                                    border: '1px dashed var(--border)',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.76rem',
                                    color: 'var(--text-muted)',
                                }}
                            >
                                Recent public events will appear here once synced with GitHub.
                            </div>
                        )}
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
