import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Briefcase, Container, Cpu, FileCode2, Layers, ShieldCheck, type LucideIcon } from 'lucide-react'

interface PillarDetail {
    id: string
    name: string
    Icon: LucideIcon
    metric: string
    description: string
    snippet: string
}

const pillarsData: PillarDetail[] = [
    {
        id: 'clean',
        name: 'Clean & Type-Safe Code',
        Icon: FileCode2,
        metric: 'Maintainable Architecture',
        description: 'Writing readable, self-documenting, and type-safe TypeScript & React codebases designed for multi-developer teams and long-term maintainability.',
        snippet: 'type ReadonlyDeep<T> = { readonly [P in keyof T]: ... }'
    },
    {
        id: 'design',
        name: 'System & API Design',
        Icon: Cpu,
        metric: 'Low-Latency Backends',
        description: 'Designing modular REST APIs, database indexing strategies (PostgreSQL & MongoDB), and clean state flows for fast, scalable web applications.',
        snippet: 'asyncHandler(async (req, res) => { ... })'
    },
    {
        id: 'security',
        name: 'Security & Access Control',
        Icon: ShieldCheck,
        metric: 'JWT · RBAC · Rate Limits',
        description: 'Implementing hardened JWT authentication, Role-Based Access Control (RBAC), Helmet headers, and Arcjet rate limiting to protect production endpoints.',
        snippet: 'authorize(allowedRoles: Role[]) => (req, res) => ...'
    },
    {
        id: 'orchestration',
        name: 'Docker & Delivery',
        Icon: Container,
        metric: 'Reproducible Builds',
        description: 'Containerizing services with multi-stage Dockerfiles, managing compose networks, and automating CI/CD workflows via GitHub Actions.',
        snippet: 'FROM node:20-alpine AS builder ... EXPOSE 3000'
    }
]

// Concentric SVG Astral Gear Ring system rotating in absolute-positioned background
const AstralRings = () => (
    <div 
        className="astral-rings-container"
        style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'min(360px, 90vw)',
            height: 'min(360px, 90vw)',
            pointerEvents: 'none',
            zIndex: 1,
            opacity: 0.32
        }}
    >
        {/* Outer Concentric Astronomical Ring */}
        <svg width="100%" height="100%" viewBox="0 0 100 100" style={{
            position: 'absolute',
            inset: 0,
            animation: 'spin-slow 35s linear infinite'
        }}>
            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--amber)" strokeWidth="0.8" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--brown-light)" strokeWidth="0.6" />
            <path d="M 50 4 L 50 10 M 50 90 L 50 96 M 4 50 L 10 50 M 90 50 L 96 50" stroke="var(--amber)" strokeWidth="0.6" />
            <text x="50" y="8" fontSize="2.5" fill="var(--amber)" textAnchor="middle" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>N</text>
            <text x="50" y="94.5" fontSize="2.5" fill="var(--amber)" textAnchor="middle" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>S</text>
            <text x="7.5" y="51" fontSize="2.5" fill="var(--amber)" textAnchor="middle" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>W</text>
            <text x="92.5" y="51" fontSize="2.5" fill="var(--amber)" textAnchor="middle" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>E</text>
        </svg>

        {/* Inner Alchemical Sigil Ring */}
        <svg width="100%" height="100%" viewBox="0 0 100 100" style={{
            position: 'absolute',
            inset: 0,
            scale: '0.78',
            animation: 'spin-slow 22s linear reverse infinite'
        }}>
            <circle cx="50" cy="50" r="44" fill="none" stroke="var(--gold)" strokeWidth="0.6" strokeDasharray="8 4" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="var(--amber-light)" strokeWidth="0.4" />
            <polygon points="50,15 60,38 83,50 60,62 50,85 40,62 17,50 40,38" fill="none" stroke="rgba(200, 118, 42, 0.25)" strokeWidth="0.5" />
        </svg>
    </div>
)

// Vintage Filigree Corner ornaments
const CornerOrnaments = () => (
    <>
        <div style={{ position: 'absolute', top: '8px', left: '8px', width: '22px', height: '22px', borderTop: '2px solid var(--amber)', borderLeft: '2px solid var(--amber)', pointerEvents: 'none', opacity: 0.6 }} />
        <div style={{ position: 'absolute', top: '14px', left: '14px', width: '4px', height: '4px', background: 'var(--gold)', borderRadius: '50%', pointerEvents: 'none', opacity: 0.6 }} />
        <div style={{ position: 'absolute', top: '8px', right: '8px', width: '22px', height: '22px', borderTop: '2px solid var(--amber)', borderRight: '2px solid var(--amber)', pointerEvents: 'none', opacity: 0.6 }} />
        <div style={{ position: 'absolute', top: '14px', right: '14px', width: '4px', height: '4px', background: 'var(--gold)', borderRadius: '50%', pointerEvents: 'none', opacity: 0.6 }} />
        <div style={{ position: 'absolute', bottom: '8px', left: '8px', width: '22px', height: '22px', borderBottom: '2px solid var(--amber)', borderLeft: '2px solid var(--amber)', pointerEvents: 'none', opacity: 0.6 }} />
        <div style={{ position: 'absolute', bottom: '14px', left: '14px', width: '4px', height: '4px', background: 'var(--gold)', borderRadius: '50%', pointerEvents: 'none', opacity: 0.6 }} />
        <div style={{ position: 'absolute', bottom: '8px', right: '8px', width: '22px', height: '22px', borderBottom: '2px solid var(--amber)', borderRight: '2px solid var(--amber)', pointerEvents: 'none', opacity: 0.6 }} />
        <div style={{ position: 'absolute', bottom: '14px', right: '14px', width: '4px', height: '4px', background: 'var(--gold)', borderRadius: '50%', pointerEvents: 'none', opacity: 0.6 }} />
    </>
)

export default function About() {
    const [activeTab, setActiveTab] = useState<'narrative' | 'affiliations' | 'runes'>('narrative')
    const [selectedRune, setSelectedRune] = useState<PillarDetail>(pillarsData[0])

    const containerVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.45, ease: 'easeOut' as const }
        }
    }

    return (
        <section
            id="about"
            className="about-section-container"
            style={{
                padding: '6.5rem 0',
                position: 'relative',
                overflow: 'hidden',
                borderBottom: '1px solid rgba(139, 80, 40, 0.15)',
            }}
        >
            {/* Ambient gold glow */}
            <div style={{
                position: 'absolute', top: '15%', right: '-10%',
                width: '450px', height: '450px', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(212,160,23,0.05) 0%, transparent 70%)',
                filter: 'blur(50px)', pointerEvents: 'none',
                zIndex: 0
            }} />

            <div className="section-wrapper" style={{ position: 'relative', zIndex: 2 }}>
                
                {/* Custom Section Header */}
                <div style={{ marginBottom: '4rem', textAlign: 'center', position: 'relative', zIndex: 2 }}>
                    <p className="section-label" style={{ marginBottom: '0.5rem' }}>01. about me</p>
                    <div className="section-divider" style={{ margin: '0 auto 1.5rem auto', maxWidth: '280px' }} />
                    <h2 style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'clamp(2rem, 5.5vw, 4.4rem)',
                        fontWeight: 900,
                        color: 'var(--brown-dark)',
                        fontStyle: 'italic',
                        letterSpacing: '0.01em'
                    }}>
                        Engineering Profile
                    </h2>
                    <p style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '1.05rem',
                        color: 'var(--text-secondary)',
                        maxWidth: '650px',
                        margin: '1rem auto 0 auto',
                        lineHeight: 1.65,
                        fontWeight: 500
                    }}>
                        Full-stack software engineer focused on scalable backend APIs, clean React interfaces, and algorithmic problem solving.
                    </p>
                </div>

                {/* Grid Split Layout */}
                <div className="about-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1.35fr',
                    gap: '3.5rem',
                    alignItems: 'stretch'
                }}>
                    
                    {/* Left Column: Alchemical Reliquary Portrait Frame */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2rem',
                        alignItems: 'center',
                        position: 'relative',
                    }}>
                        {/* Astral Gear Backdrop & Double-Bordered Portrait Canvas */}
                        <div 
                            className="about-portrait-card"
                            style={{
                                width: '100%',
                                background: 'var(--bg-card)',
                                backdropFilter: 'blur(12px)',
                                border: '1.5px solid rgba(139, 80, 40, 0.22)',
                                borderRadius: '16px',
                                boxShadow: '0 16px 40px rgba(92,51,23,0.08), inset 0 0 12px rgba(200, 118, 42, 0.02)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <CornerOrnaments />
                            <AstralRings />

                            {/* Double-bordered Portrait Frame */}
                            <motion.div
                                whileHover={{ scale: 1.03 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                style={{
                                    width: '230px',
                                    height: '230px',
                                    borderRadius: '12px',
                                    border: '4px solid var(--amber)',
                                    overflow: 'hidden',
                                    boxShadow: 'var(--shadow-warm-lg), 0 0 20px rgba(200, 118, 42, 0.15)',
                                    position: 'relative',
                                    zIndex: 2,
                                    marginBottom: '2.5rem',
                                    cursor: 'pointer'
                                }}
                            >
                                <img
                                    src="/My_Photos/photo2.png"
                                    alt="Mayank Kumar in front of building"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        transition: 'transform 0.4s ease'
                                    }}
                                />
                            </motion.div>

                            {/* Vital Signs / RPG Ledger */}
                            <div style={{
                                width: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.8rem',
                                zIndex: 2,
                                borderTop: '2.5px solid rgba(139, 80, 40, 0.15)',
                                paddingTop: '1.5rem'
                            }}>
                                <h4 style={{
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.68rem',
                                    color: 'var(--amber)',
                                    letterSpacing: '0.15em',
                                    textTransform: 'uppercase',
                                    fontWeight: 800,
                                    marginBottom: '0.2rem'
                                }}>
                                    Profile Snapshot
                                </h4>
                                
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    {[
                                        { label: 'Name', val: 'Mayank Kumar' },
                                        { label: 'Role', val: 'Full-Stack SDE' },
                                        { label: 'Experience', val: 'IQVenus Technologies (Intern)' },
                                        { label: 'Core Stack', val: 'MERN · TypeScript · SQL' },
                                    ].map((stat, idx) => (
                                        <div key={idx} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            fontSize: '0.86rem',
                                            fontFamily: 'var(--font-body)',
                                            fontWeight: 500,
                                            color: stat.label === 'Name' ? 'var(--brown-dark)' : 'var(--text-secondary)'
                                        }}>
                                            <span style={{
                                                fontSize: '0.72rem',
                                                fontFamily: 'var(--font-mono)',
                                                color: 'var(--text-muted)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.04em'
                                            }}>{stat.label}</span>
                                            <span style={{
                                                fontFamily: stat.label === 'Role' || stat.label === 'Name' ? 'var(--font-display)' : 'inherit',
                                                fontStyle: stat.label === 'Role' ? 'italic' : 'normal',
                                                fontWeight: stat.label === 'Name' ? 800 : 600,
                                            }}>{stat.val}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Tabbed Monograph Ledger */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2rem',
                        minWidth: 0
                    }}>
                        {/* Leather-bound style Tab Switcher */}
                        <div 
                            className="about-tabs-container"
                            style={{
                                display: 'flex',
                                gap: '0.5rem',
                                padding: '0.5rem',
                                background: 'var(--bg-card)',
                                backdropFilter: 'blur(10px)',
                                border: '1.5px solid var(--border)',
                                borderRadius: '10px',
                                boxShadow: 'inset 0 2px 8px rgba(92,51,23,0.08)'
                            }}
                        >
                            {[
                                { id: 'narrative', label: 'Overview', Icon: BookOpen },
                                { id: 'affiliations', label: 'Experience', Icon: Briefcase },
                                { id: 'runes', label: 'Core Pillars', Icon: Layers },
                            ].map((tab) => {
                                const isActive = activeTab === tab.id
                                const TabIcon = tab.Icon
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id as 'narrative' | 'affiliations' | 'runes')}
                                        className="parchment-tag"
                                        style={{
                                            flex: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem',
                                            padding: '0.7rem 0.5rem',
                                            border: isActive ? '2px solid var(--amber)' : '2px solid transparent',
                                            borderRadius: '8px',
                                            fontFamily: 'var(--font-display)',
                                            fontSize: '0.9rem',
                                            fontWeight: 800,
                                            color: isActive ? '#fff' : 'var(--text-secondary)',
                                            background: isActive 
                                                ? 'linear-gradient(135deg, var(--amber) 0%, var(--brown-light) 100%)' 
                                                : 'var(--bg-cream)',
                                            boxShadow: isActive 
                                                ? '0 6px 14px rgba(200, 118, 42, 0.25)' 
                                                : '0 1px 4px rgba(44, 24, 16, 0.03)',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                                        }}
                                    >
                                        <TabIcon size={15} />
                                        {tab.label}
                                    </button>
                                )
                            })}
                        </div>

                        {/* Interactive Tab Pages Panel */}
                        <div style={{ flex: 1, display: 'flex', minWidth: 0, width: '100%' }}>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    variants={containerVariants}
                                    initial="hidden"
                                    animate="visible"
                                    exit="hidden"
                                    className="about-details-card"
                                    style={{
                                        width: '100%',
                                        background: 'var(--bg-card)',
                                        backdropFilter: 'blur(12px)',
                                        border: '1.5px solid rgba(139, 80, 40, 0.22)',
                                        borderRadius: '16px',
                                        boxShadow: '0 16px 40px rgba(92,51,23,0.08)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '1.5rem',
                                        minHeight: '410px',
                                        minWidth: 0
                                    }}
                                >
                                    <CornerOrnaments />

                                    {/* Tab 1: The Story Narrative */}
                                    {activeTab === 'narrative' && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', height: '100%', justifyContent: 'center' }}>
                                            <h3 style={{
                                                fontFamily: 'var(--font-display)',
                                                fontSize: '1.65rem',
                                                fontWeight: 800,
                                                fontStyle: 'italic',
                                                color: 'var(--brown-dark)',
                                                borderBottom: '1.5px solid rgba(139,80,40,0.12)',
                                                paddingBottom: '0.6rem',
                                                marginBottom: '0.4rem'
                                            }}>
                                                Engineering Focus
                                            </h3>
                                            
                                            <p 
                                                className="about-narrative-text"
                                                style={{
                                                    color: 'var(--text-primary)',
                                                    lineHeight: 1.75,
                                                    fontFamily: 'var(--font-body)',
                                                    fontWeight: 500,
                                                    margin: 0
                                                }}
                                            >
                                                <span style={{
                                                    float: 'left',
                                                    fontFamily: 'var(--font-display)',
                                                    fontSize: '3.6rem',
                                                    lineHeight: '3.2rem',
                                                    fontWeight: 900,
                                                    color: 'var(--amber)',
                                                    marginRight: '0.6rem',
                                                    marginTop: '0.2rem',
                                                    textShadow: '2px 2px 0 rgba(200, 118, 42, 0.1)'
                                                }}>I</span>
                                                'm a <strong>Full-Stack Software Developer</strong> who enjoys turning complex engineering problems into clean, high-throughput software. Most recently at <strong>IQVenus Technologies</strong>, I built, optimized, and shipped production MERN features end-to-end.
                                            </p>
                                            
                                            <p 
                                                className="about-narrative-text"
                                                style={{
                                                    color: 'var(--text-secondary)',
                                                    lineHeight: 1.75,
                                                    fontFamily: 'var(--font-body)',
                                                    fontWeight: 500,
                                                    margin: 0
                                                }}
                                            >
                                                My core expertise spans the <strong>MERN &amp; TypeScript ecosystem</strong> — designing secure REST APIs, implementing JWT/RBAC authorization, optimizing SQL &amp; NoSQL queries, and containerizing services with Docker. Alongside product engineering, I lead technical teams at IIC and compete regularly in national hackathons and collegiate CP contests.
                                            </p>

                                            {/* Engineering Principle Quote */}
                                            <div style={{
                                                background: 'rgba(200, 118, 42, 0.05)',
                                                borderLeft: '4px solid var(--amber)',
                                                padding: '0.9rem 1.25rem',
                                                borderRadius: '0 8px 8px 0',
                                                marginTop: '0.5rem',
                                                fontStyle: 'italic',
                                                fontFamily: 'var(--font-display)',
                                                fontSize: '0.92rem',
                                                color: 'var(--text-secondary)',
                                                lineHeight: 1.5
                                            }}>
                                                "Good software is simple to reason about, fast under load, and built with security and maintainability from day one."
                                            </div>
                                        </div>
                                    )}

                                    {/* Tab 2: The Timeline Affiliations */}
                                    {activeTab === 'affiliations' && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                            <h3 style={{
                                                fontFamily: 'var(--font-display)',
                                                fontSize: '1.65rem',
                                                fontWeight: 800,
                                                fontStyle: 'italic',
                                                color: 'var(--brown-dark)',
                                                borderBottom: '1.5px solid rgba(139,80,40,0.12)',
                                                paddingBottom: '0.6rem',
                                                marginBottom: '0.4rem'
                                            }}>
                                                Professional Timeline
                                            </h3>

                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '1.75rem',
                                                position: 'relative',
                                                paddingLeft: '1.75rem',
                                                borderLeft: '2px solid rgba(139, 80, 40, 0.15)'
                                            }}>
                                                {/* Node 1: IQVenus */}
                                                <div style={{ position: 'relative' }}>
                                                    <span style={{
                                                        position: 'absolute',
                                                        left: 'calc(-1.75rem - 6.5px)',
                                                        top: '3px',
                                                        width: '12px',
                                                        height: '12px',
                                                        borderRadius: '50%',
                                                        background: 'var(--amber)',
                                                        border: '2px solid var(--bg-cream)',
                                                        boxShadow: '0 0 8px var(--amber-glow)',
                                                        zIndex: 2
                                                    }} />
                                                    
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.25rem' }}>
                                                        <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 800, color: 'var(--brown-dark)', margin: 0 }}>
                                                            IQVenus Technologies
                                                        </h4>
                                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--amber)', background: 'rgba(200,118,42,0.08)', padding: '0.2rem 0.6rem', borderRadius: '100px', fontWeight: 700 }}>
                                                            Internship
                                                        </span>
                                                    </div>
                                                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)', margin: '0.2rem 0 0.5rem 0', fontWeight: 700 }}>
                                                        SDE Intern · Jan – May
                                                    </p>
                                                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                                                        Built production React interfaces, optimized SQL &amp; MongoDB queries, and secured backend REST APIs with JWT authentication and RBAC.
                                                    </p>
                                                </div>

                                                {/* Node 2: IIC Technical Head */}
                                                <div style={{ position: 'relative' }}>
                                                    <span style={{
                                                        position: 'absolute',
                                                        left: 'calc(-1.75rem - 6.5px)',
                                                        top: '3px',
                                                        width: '12px',
                                                        height: '12px',
                                                        borderRadius: '50%',
                                                        background: 'var(--brown-light)',
                                                        border: '2px solid var(--bg-cream)',
                                                        zIndex: 2
                                                    }} />
                                                    
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.25rem' }}>
                                                        <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 800, color: 'var(--brown-dark)', margin: 0 }}>
                                                            Institution&apos;s Innovation Council (IIC)
                                                        </h4>
                                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--text-muted)', background: 'rgba(139,80,40,0.06)', padding: '0.2rem 0.6rem', borderRadius: '100px', fontWeight: 700 }}>
                                                            Leadership
                                                        </span>
                                                    </div>
                                                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)', margin: '0.2rem 0 0.5rem 0', fontWeight: 700 }}>
                                                        Technical Head · Jan 2026 – Present
                                                    </p>
                                                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                                                        Leading a 6-member engineering team, enforcing PR code reviews, mentoring React/Node developers, and running IIC&apos;s competitive programming group.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Tab 3: Runic Essences (Traits) */}
                                    {activeTab === 'runes' && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', height: '100%', minWidth: 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1.5px solid rgba(139,80,40,0.12)', paddingBottom: '0.6rem', marginBottom: '0.2rem' }}>
                                                <h3 style={{
                                                    fontFamily: 'var(--font-display)',
                                                    fontSize: '1.65rem',
                                                    fontWeight: 800,
                                                    fontStyle: 'italic',
                                                    color: 'var(--brown-dark)',
                                                    margin: 0
                                                }}>
                                                    Core Engineering Pillars
                                                </h3>
                                                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--amber)', fontWeight: 800 }}>
                                                    Select Pillar
                                                </span>
                                            </div>

                                            {/* Pillar Selector Buttons */}
                                            <div style={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                                                gap: '0.75rem'
                                            }} className="skills-grid">
                                                {pillarsData.map((pillar) => {
                                                    const isSelected = selectedRune.id === pillar.id
                                                    const PillarIcon = pillar.Icon
                                                    return (
                                                        <motion.button
                                                            key={pillar.id}
                                                            onClick={() => setSelectedRune(pillar)}
                                                            whileHover={{ scale: 1.04 }}
                                                            whileTap={{ scale: 0.96 }}
                                                            style={{
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                alignItems: 'center',
                                                                gap: '0.45rem',
                                                                padding: '0.9rem 0.5rem',
                                                                background: isSelected ? 'var(--bg-cream)' : 'var(--bg-card)',
                                                                border: isSelected ? '2px solid var(--amber)' : '1.5px solid var(--border)',
                                                                borderRadius: '8px',
                                                                boxShadow: isSelected 
                                                                    ? '0 6px 15px rgba(200,118,42,0.12), inset 0 0 8px rgba(200,118,42,0.03)' 
                                                                    : '0 2px 6px rgba(44,24,16,0.02)',
                                                                cursor: 'pointer',
                                                                transition: 'border-color 0.25s, background-color 0.25s',
                                                            }}
                                                        >
                                                            <div style={{
                                                                width: '32px',
                                                                height: '32px',
                                                                borderRadius: '8px',
                                                                background: 'var(--amber-pale)',
                                                                border: '1px solid var(--border-amber)',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: 'var(--amber)',
                                                            }}>
                                                                <PillarIcon size={17} />
                                                            </div>
                                                            <span style={{
                                                                fontFamily: 'var(--font-mono)',
                                                                fontSize: '0.65rem',
                                                                fontWeight: 800,
                                                                color: isSelected ? 'var(--amber)' : 'var(--text-secondary)',
                                                                textAlign: 'center',
                                                                lineHeight: 1.2
                                                            }}>{pillar.name}</span>
                                                        </motion.button>
                                                    )
                                                })}
                                            </div>

                                            {/* Selected Pillar Details */}
                                            <AnimatePresence mode="wait">
                                                <motion.div
                                                    key={selectedRune.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ duration: 0.25 }}
                                                    className="rune-details-card"
                                                    style={{
                                                        flex: 1,
                                                        background: '#19110c',
                                                        border: '1.5px solid var(--border-strong)',
                                                        borderRadius: '8px',
                                                        padding: '1.1rem 1.4rem',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        boxShadow: '0 8px 24px rgba(44,24,16,0.18)',
                                                        position: 'relative'
                                                    }}
                                                >
                                                    <div style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        alignItems: 'center',
                                                        flexWrap: 'wrap',
                                                        gap: '0.5rem',
                                                        width: '100%'
                                                    }}>
                                                        <h4 style={{
                                                            fontFamily: 'var(--font-display)',
                                                            fontStyle: 'italic',
                                                            fontSize: 'clamp(0.95rem, 4vw, 1.15rem)',
                                                            fontWeight: 800,
                                                            color: 'var(--amber-light)',
                                                            margin: 0
                                                        }}>
                                                            {selectedRune.name}
                                                        </h4>
                                                        <span style={{
                                                            fontFamily: 'var(--font-mono)',
                                                            fontSize: '0.68rem',
                                                            color: '#9ebf7a',
                                                            fontWeight: 700,
                                                            whiteSpace: 'nowrap'
                                                        }}>
                                                            {selectedRune.metric}
                                                        </span>
                                                    </div>
                                                    
                                                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: '#c8c0a0', lineHeight: 1.6, margin: 0 }}>
                                                        {selectedRune.description}
                                                    </p>

                                                    <div style={{
                                                        fontFamily: 'var(--font-mono)',
                                                        fontSize: '0.68rem',
                                                        color: '#d4845a',
                                                        background: '#120c08',
                                                        padding: '0.4rem 0.8rem',
                                                        borderRadius: '4px',
                                                        border: '1px solid var(--border)',
                                                        marginTop: '0.2rem',
                                                        overflowX: 'auto',
                                                        whiteSpace: 'nowrap',
                                                        width: '100%',
                                                        boxSizing: 'border-box',
                                                        minWidth: 0
                                                    }}>
                                                        <span style={{ color: 'var(--text-light)', marginRight: '0.5rem', userSelect: 'none' }}>▸ pattern:</span>
                                                        {selectedRune.snippet}
                                                    </div>
                                                </motion.div>
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                </div>

            </div>
        </section>
    )
}
