import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, BarChart3, Download, Github, Linkedin, Mail } from 'lucide-react'

const firstNameContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.1
        }
    }
} as const

const lastNameContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.45
        }
    }
} as const

const letterAnim = {
    hidden: { opacity: 0, y: 35, rotateX: -45 },
    visible: {
        opacity: 1,
        y: 0,
        rotateX: 0,
        transition: {
            type: 'spring',
            damping: 12,
            stiffness: 120
        }
    }
} as const

const ROLES = [
    'SDE Intern @ IQVenus Technologies',
    'Full-Stack Software Engineer',
    'MERN & TypeScript Developer',
    'Competitive Programmer',
]

function TypingText() {
    const [roleIdx, setRoleIdx] = useState(0)
    const [displayed, setDisplayed] = useState('')
    const [typing, setTyping] = useState(true)

    useEffect(() => {
        const target = ROLES[roleIdx]
        if (typing) {
            if (displayed.length < target.length) {
                const t = setTimeout(() => setDisplayed(target.slice(0, displayed.length + 1)), 55)
                return () => clearTimeout(t)
            }
            const t = setTimeout(() => setTyping(false), 2000)
            return () => clearTimeout(t)
        }
        if (displayed.length > 0) {
            const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 28)
            return () => clearTimeout(t)
        }
        const t = setTimeout(() => {
            setRoleIdx(i => (i + 1) % ROLES.length)
            setTyping(true)
        }, 120)
        return () => clearTimeout(t)
    }, [displayed, typing, roleIdx])

    return (
        <span style={{ color: '#faf5e9', fontWeight: 600, textShadow: '0 0 12px rgba(250,245,233,0.2)' }}>
            {displayed}
            <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                style={{
                    display: 'inline-block',
                    width: '3px',
                    height: '1.05em',
                    background: '#d4b874',
                    marginLeft: 5,
                    verticalAlign: 'middle',
                    borderRadius: 1.5,
                    boxShadow: '0 0 8px #d4b874',
                }}
            />
        </span>
    )
}

const QUICK_HIGHLIGHTS = [
    'SDE Intern @ IQVenus',
    '2× National Hackathon Finalist',
    'CEMK CP Rank #8',
    'JU CP Finalist',
]

export default function Hero() {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const handleMouse = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY })
        window.addEventListener('mousemove', handleMouse)
        return () => window.removeEventListener('mousemove', handleMouse)
    }, [])

    const bgX = (mousePos.x / (window.innerWidth || 1) - 0.5) * 12
    const bgY = (mousePos.y / (window.innerHeight || 1) - 0.5) * 8

    const firstName = 'Mayank'.split('')
    const lastName = 'Kumar'.split('')

    return (
        <section
            id="home"
            className="hero-library-bg"
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                padding: '6.5rem 2rem 3rem',
            }}
        >
            {/* Ambient warm lighting */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0, pointerEvents: 'none' }}>
                <motion.div
                    animate={{ x: bgX * 1.5, y: bgY * 1.5 }}
                    style={{
                        position: 'absolute', top: '10%', left: '20%',
                        width: '450px', height: '450px', borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(212,160,23,0.15) 0%, transparent 75%)',
                        filter: 'blur(60px)',
                    }}
                />
                <motion.div
                    animate={{ x: bgX * -1, y: bgY * -1 }}
                    style={{
                        position: 'absolute', bottom: '10%', right: '15%',
                        width: '380px', height: '380px', borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(200,118,42,0.1) 0%, transparent 70%)',
                        filter: 'blur(50px)',
                    }}
                />
            </div>

            {/* Content Container */}
            <div
                style={{
                    position: 'relative',
                    zIndex: 2,
                    maxWidth: '1200px',
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1.25fr',
                    gap: '4rem',
                    alignItems: 'center',
                }}
                className="featured-project-grid"
            >
                {/* Left Column: Portrait Frame */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="hero-portal-col"
                >
                    {/* Unique celestial/magical circular summoning frame */}
                    <div className="celestial-portal-container">
                        {/* Outer rotating astronomical ring 1 */}
                        <div style={{
                            position: 'absolute',
                            width: '98%',
                            height: '98%',
                            borderRadius: '50%',
                            border: '2px solid rgba(212, 160, 23, 0.45)',
                            borderStyle: 'double',
                            animation: 'orbit-spin 45s linear infinite',
                            pointerEvents: 'none',
                        }} />

                        {/* Rotating dashed ring 2 */}
                        <div style={{
                            position: 'absolute',
                            width: '90%',
                            height: '90%',
                            borderRadius: '50%',
                            border: '1.5px dashed rgba(200, 118, 42, 0.6)',
                            animation: 'orbit-spin 25s linear infinite reverse',
                            pointerEvents: 'none',
                        }} />

                        {/* Solid inner parchment frame background (Larger circular core) */}
                        <div style={{
                            position: 'absolute',
                            width: '84%',
                            height: '84%',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, #fcf4db 0%, #ecd59f 60%, #c8963e 100%)',
                            border: '4px solid #8b5e3c',
                            boxShadow: '0 12px 36px rgba(44, 24, 16, 0.35), inset 0 0 24px rgba(44, 24, 16, 0.25)',
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            {/* Inner astronomical stars background inside the circle */}
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                opacity: 0.15,
                                backgroundImage: `
                                    radial-gradient(circle, rgba(139,80,40,0.4) 1px, transparent 1px),
                                    radial-gradient(circle, rgba(139,80,40,0.4) 1.5px, transparent 1.5px)
                                `,
                                backgroundSize: '24px 24px',
                                backgroundPosition: '0 0, 12px 12px',
                            }} />

                            {/* Greenish-yellow magical core aura glow behind the portrait */}
                            <div style={{
                                position: 'absolute',
                                width: '130%',
                                height: '130%',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle, rgba(173, 223, 35, 0.55) 0%, rgba(212, 190, 23, 0.3) 50%, transparent 75%)',
                                filter: 'blur(35px)',
                                zIndex: 1,
                                pointerEvents: 'none',
                            }} />

                            {/* Profile image centered inside the circular solid frame */}
                            <img
                                src="/My_Photos/photo2.png"
                                alt="Mayank Kumar"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain',
                                    position: 'relative',
                                    zIndex: 2,
                                    transform: 'scale(1.2) translateY(-7%)',
                                }}
                            />
                        </div>

                        {/* Outer locked magic circle runes */}
                        <div style={{
                            position: 'absolute',
                            width: '100%',
                            height: '100%',
                            top: 0,
                            left: 0,
                            animation: 'orbit-spin 50s linear infinite',
                            pointerEvents: 'none',
                            zIndex: 6
                        }}>
                            <div className="portal-rune portal-rune-1" style={{ animation: 'rotate-counter-clockwise 50s linear infinite' }}>
                                <div className="float-rune-1" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <img
                                        src="/Design/d4.svg"
                                        alt="Express Emblem"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))'
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="portal-rune portal-rune-2" style={{ animation: 'rotate-counter-clockwise 50s linear infinite' }}>
                                <div className="float-rune-2" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <img
                                        src="/Design/d5.svg"
                                        alt="MongoDB Emblem"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))'
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="portal-rune portal-rune-3" style={{ animation: 'rotate-counter-clockwise 50s linear infinite' }}>
                                <div className="float-rune-3" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <img
                                        src="/Design/d6.svg"
                                        alt="React Emblem"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))'
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="portal-rune portal-rune-4" style={{ animation: 'rotate-counter-clockwise 50s linear infinite' }}>
                                <div className="float-rune-4" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <img
                                        src="/Design/d9.svg"
                                        alt="Node Emblem"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.4))'
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Overlay golden corner glyph accents */}
                        <div style={{
                            position: 'absolute',
                            width: '100%',
                            height: '100%',
                            pointerEvents: 'none',
                            zIndex: 6,
                        }}>
                            <span style={{ position: 'absolute', top: '25px', left: '25px', color: '#c8762a', fontSize: '0.8rem', opacity: 0.85 }}>✦</span>
                            <span style={{ position: 'absolute', top: '25px', right: '25px', color: '#c8762a', fontSize: '0.8rem', opacity: 0.85 }}>✦</span>
                            <span style={{ position: 'absolute', bottom: '25px', left: '25px', color: '#c8762a', fontSize: '0.8rem', opacity: 0.85 }}>✦</span>
                            <span style={{ position: 'absolute', bottom: '25px', right: '25px', color: '#c8762a', fontSize: '0.8rem', opacity: 0.85 }}>✦</span>
                        </div>
                    </div>
                </motion.div>

                {/* Right Column: Recruiter-First Pitch & Actions */}
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                    className="hero-text-col"
                >
                    {/* Hiring Availability Badge */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.55rem',
                            padding: '0.4rem 0.9rem',
                            borderRadius: '999px',
                            background: 'rgba(20, 14, 10, 0.55)',
                            border: '1px solid rgba(212, 184, 116, 0.4)',
                            marginBottom: '1.25rem',
                            backdropFilter: 'blur(8px)',
                        }}
                    >
                        <span className="live-pulse-dot" />
                        <span style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                            color: '#faf5e9',
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                        }}>
                            Open to SDE &amp; Full-Stack Roles
                        </span>
                    </motion.div>

                    {/* Staggered Name */}
                    <div className="hero-name-container" style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginBottom: '1.25rem' }}>
                        <motion.div
                            variants={firstNameContainer}
                            initial="hidden"
                            animate="visible"
                            style={{ display: 'flex', gap: '0.04em', margin: 0, lineHeight: 1.1, paddingBottom: '0.1em' }}
                        >
                            {firstName.map((letter, index) => (
                                <motion.span
                                    key={index}
                                    variants={letterAnim}
                                    className="name-letter"
                                    whileHover={{ scale: 1.15, y: -6, transition: { duration: 0.1 } }}
                                    style={{
                                        fontFamily: 'var(--font-display)',
                                        fontSize: 'clamp(3.3rem, 6.8vw, 6.2rem)',
                                        fontWeight: 900,
                                        display: 'inline-block',
                                        cursor: 'default',
                                        background: 'linear-gradient(135deg, #faf5e9 0%, #f9f7f3ff 50%, #d4b874 100%)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        userSelect: 'none',
                                    }}
                                >
                                    {letter}
                                </motion.span>
                            ))}
                        </motion.div>

                        <motion.div
                            variants={lastNameContainer}
                            initial="hidden"
                            animate="visible"
                            style={{ display: 'flex', gap: '0.04em', margin: 0, lineHeight: 0.95, paddingBottom: '0.1em' }}
                        >
                            {lastName.map((letter, index) => (
                                <motion.span
                                    key={index}
                                    variants={letterAnim}
                                    className="name-letter"
                                    whileHover={{ scale: 1.15, y: -6, transition: { duration: 0.1 } }}
                                    style={{
                                        fontFamily: 'var(--font-display)',
                                        fontSize: 'clamp(3.3rem, 6.8vw, 6.2rem)',
                                        fontWeight: 900,
                                        display: 'inline-block',
                                        cursor: 'default',
                                        background: 'linear-gradient(135deg, #d4b874 0%, #f2ede8ff 50%, #b8860b 100%)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        userSelect: 'none',
                                    }}
                                >
                                    {letter}
                                </motion.span>
                            ))}
                        </motion.div>
                    </div>

                    {/* Dynamic Role */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.7 }}
                        className="hero-tagline"
                        style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '1.05rem',
                            color: '#b8a07c',
                            letterSpacing: '0.03em',
                            marginBottom: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            flexWrap: 'wrap',
                            minHeight: '2rem',
                        }}
                    >
                        <span style={{ color: '#c8762a' }}>▸</span>
                        <TypingText />
                    </motion.div>

                    {/* Clear Value Proposition */}
                    <motion.p
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.85 }}
                        className="hero-desc"
                        style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '1rem',
                            color: 'rgba(250, 245, 233, 0.86)',
                            lineHeight: 1.65,
                            maxWidth: '580px',
                            marginBottom: '1.4rem',
                        }}
                    >
                        Full-Stack Engineer building scalable MERN &amp; TypeScript applications, secure JWT/RBAC APIs, and production web systems — backed by strong competitive programming fundamentals.
                    </motion.p>

                    {/* Recruiter Proof Chips */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.95 }}
                        className="hero-proof-chips"
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '0.55rem',
                            marginBottom: '2rem',
                        }}
                    >
                        {QUICK_HIGHLIGHTS.map((item) => (
                            <span
                                key={item}
                                style={{
                                    padding: '0.32rem 0.72rem',
                                    borderRadius: '6px',
                                    background: 'rgba(250, 245, 233, 0.08)',
                                    border: '1px solid rgba(212, 184, 116, 0.28)',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.7rem',
                                    color: '#f2e6cc',
                                }}
                            >
                                {item}
                            </span>
                        ))}
                    </motion.div>

                    {/* Crisp Recruiter CTAs */}
                    <div
                        className="hero-ctas"
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: '0.9rem',
                        }}
                    >
                        <a
                            href="/Mayank_Kumar_Resume.pdf"
                            download="Mayank_Kumar_Resume.pdf"
                            className="hero-primary-cta"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.85rem 1.5rem',
                                borderRadius: '8px',
                                background: 'linear-gradient(135deg, #c8762a 0%, #e09840 100%)',
                                color: '#fffdf8',
                                fontFamily: 'var(--font-body)',
                                fontSize: '0.9rem',
                                fontWeight: 700,
                                textDecoration: 'none',
                                boxShadow: '0 8px 24px rgba(200, 118, 42, 0.35)',
                                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                            }}
                        >
                            <Download size={16} /> Download Resume
                        </a>

                        <a
                            href="#contact"
                            className="hero-secondary-cta"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: '0.85rem 1.4rem',
                                borderRadius: '8px',
                                background: 'rgba(250, 245, 233, 0.1)',
                                border: '1px solid rgba(250, 245, 233, 0.35)',
                                color: '#faf5e9',
                                fontFamily: 'var(--font-body)',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                textDecoration: 'none',
                                backdropFilter: 'blur(6px)',
                            }}
                        >
                            Hire / Contact Me <ArrowRight size={15} />
                        </a>

                        <div className="hero-social-row" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                            {[
                                { href: 'https://github.com/mayank18500', icon: <Github size={17} />, label: 'GitHub', external: true },
                                { href: 'https://www.linkedin.com/in/mayank-kumar-3155692a4/', icon: <Linkedin size={17} />, label: 'LinkedIn', external: true },
                                { href: 'mailto:mayank01082005@gmail.com', icon: <Mail size={17} />, label: 'Email', external: false },
                                { href: '#coding-matrix', icon: <BarChart3 size={17} />, label: 'Live Stats', external: false },
                            ].map((s) => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    target={s.external ? '_blank' : undefined}
                                    rel={s.external ? 'noopener noreferrer' : undefined}
                                    aria-label={s.label}
                                    title={s.label}
                                    style={{
                                        width: '42px',
                                        height: '42px',
                                        borderRadius: '8px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'rgba(250, 245, 233, 0.08)',
                                        border: '1px solid rgba(212, 184, 116, 0.3)',
                                        color: '#faf5e9',
                                        textDecoration: 'none',
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    {s.icon}
                                </a>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
