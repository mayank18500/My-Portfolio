import { useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import {
    Award,
    Code2,
    Flame,
    GitBranch,
    Image as ImageIcon,
    Medal,
    Trophy,
    X,
    type LucideIcon,
} from 'lucide-react'

interface AchievementItem {
    Icon: LucideIcon
    title: string
    badge?: string
    desc: string
    photo?: string
}

const achievements: AchievementItem[] = [
    {
        Icon: Medal,
        title: 'CEMK CP Rank 8',
        badge: '76 Teams · 250+ Students → Top 30 → #8',
        desc: 'Competed against 76 inter-college teams (~250 students), cleared Round 1 among only 30 qualifiers, and secured Rank 8 in the final round.',
        photo: '/My_Photos/CEMK_photo.jpeg',
    },
    {
        Icon: Award,
        title: 'JU CP Contest Finalist',
        badge: 'Jadavpur University',
        desc: 'Qualified as a finalist in the JU Competitive Programming Contest competing against participants from IIT Kharagpur, IIT Madras, Jadavpur University, and Calcutta University.',
    },
    {
        Icon: Flame,
        title: '2x National Hackathon Finalist',
        badge: 'Odoo × Flux National Hackathon',
        desc: 'Cleared the Odoo × Flux national-level hackathon, reaching 2 national-level hackathon finalist finishes.',
    },
    {
        Icon: Trophy,
        title: '2x Hackathon Winner',
        desc: 'Won first place in competitive hackathons by building a full-stack mental health focus application in a 36-hour sprint.',
    },
    {
        Icon: Code2,
        title: 'Web Dev & APIs Specialist',
        desc: 'Built robust backend APIs, optimized SQL queries, and scaled client-facing web applications at IQVenus Technologies.',
    },
    {
        Icon: GitBranch,
        title: 'Contributed to Git & React',
        desc: 'Active contributor in open-source projects, fixing issues and adding features for community libraries.',
    },
]

export default function Achievements() {
    const ref = useRef(null)
    const inView = useInView(ref, { once: true, margin: '-80px' })
    const [activePhoto, setActivePhoto] = useState<{ title: string; url: string } | null>(null)

    return (
        <section
            id="achievements"
            className="split-white-section"
            style={{
                padding: '6rem 0',
                position: 'relative',
                background: '#ffffff',
            }}
        >
            <div className="section-wrapper" ref={ref}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                    style={{ marginBottom: '3.5rem' }}
                >
                    <p className="section-label" style={{ marginBottom: '0.5rem' }}>
                        05. achievements
                    </p>
                    <div className="section-divider" />
                    <h2
                        className="heading-lg"
                        style={{
                            color: 'var(--brown-dark)',
                            fontStyle: 'italic',
                            marginTop: '1rem',
                            marginBottom: '1.5rem',
                        }}
                    >
                        Achievements
                    </h2>
                </motion.div>

                {/* Responsive 3x2 Achievements Grid */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                        gap: '1.5rem',
                    }}
                >
                    {achievements.map((ach, i) => {
                        const Icon = ach.Icon
                        return (
                            <motion.div
                                key={ach.title}
                                initial={{ opacity: 0, y: 40 }}
                                animate={inView ? { opacity: 1, y: 0 } : {}}
                                transition={{ delay: 0.1 + i * 0.08, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                                whileHover={{ y: -5 }}
                                style={{
                                    padding: '1.85rem',
                                    background: 'var(--bg-card)',
                                    border: '1px solid var(--border)',
                                    borderRadius: '12px',
                                    boxShadow: '0 6px 20px rgba(92, 51, 23, 0.05)',
                                    transition: 'all 0.3s ease',
                                    textAlign: 'left',
                                    display: 'flex',
                                    flexDirection: 'column',
                                }}
                                onMouseEnter={(e) => {
                                    const el = e.currentTarget as HTMLDivElement
                                    el.style.boxShadow = 'var(--shadow-warm)'
                                    el.style.borderColor = 'var(--amber)'
                                }}
                                onMouseLeave={(e) => {
                                    const el = e.currentTarget as HTMLDivElement
                                    el.style.boxShadow = '0 6px 20px rgba(92, 51, 23, 0.05)'
                                    el.style.borderColor = 'var(--border)'
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: '0.75rem',
                                        marginBottom: '1rem',
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '44px',
                                            height: '44px',
                                            borderRadius: '12px',
                                            background: 'var(--amber-pale)',
                                            border: '1.5px solid var(--border-amber)',
                                            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'var(--amber)',
                                            flexShrink: 0,
                                        }}
                                    >
                                        <Icon size={21} strokeWidth={2} />
                                    </div>
                                    {ach.badge && (
                                        <span
                                            style={{
                                                fontFamily: 'var(--font-mono)',
                                                fontSize: '0.65rem',
                                                color: 'var(--amber)',
                                                background: 'var(--amber-pale)',
                                                border: '1px solid var(--border-amber)',
                                                borderRadius: '999px',
                                                padding: '0.25rem 0.65rem',
                                                letterSpacing: '0.03em',
                                                textAlign: 'right',
                                            }}
                                        >
                                            {ach.badge}
                                        </span>
                                    )}
                                </div>

                                <h3
                                    style={{
                                        fontFamily: 'var(--font-display)',
                                        fontStyle: 'italic',
                                        fontSize: '1.35rem',
                                        fontWeight: 800,
                                        color: 'var(--brown-dark)',
                                        marginBottom: '0.65rem',
                                        lineHeight: 1.3,
                                    }}
                                >
                                    {ach.title}
                                </h3>

                                <p
                                    style={{
                                        fontFamily: 'var(--font-body)',
                                        fontSize: '0.9rem',
                                        color: 'var(--text-secondary)',
                                        lineHeight: 1.6,
                                        margin: 0,
                                        flex: 1,
                                    }}
                                >
                                    {ach.desc}
                                </p>

                                {ach.photo && (
                                    <div style={{ marginTop: '1.1rem' }}>
                                        <div
                                            onClick={() => setActivePhoto({ title: ach.title, url: ach.photo! })}
                                            style={{
                                                position: 'relative',
                                                height: '135px',
                                                borderRadius: '8px',
                                                overflow: 'hidden',
                                                border: '1px solid var(--border)',
                                                cursor: 'pointer',
                                                marginBottom: '0.65rem',
                                            }}
                                        >
                                            <img
                                                src={ach.photo}
                                                alt={ach.title}
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover',
                                                    display: 'block',
                                                }}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setActivePhoto({ title: ach.title, url: ach.photo! })}
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.4rem',
                                                padding: '0.38rem 0.8rem',
                                                borderRadius: '999px',
                                                border: '1px solid var(--border-amber)',
                                                background: 'var(--amber-pale)',
                                                color: 'var(--amber)',
                                                fontFamily: 'var(--font-mono)',
                                                fontSize: '0.72rem',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <ImageIcon size={13} /> View Event Photo
                                        </button>
                                    </div>
                                )}
                            </motion.div>
                        )
                    })}
                </div>
            </div>

            {/* Event Photo Lightbox Modal */}
            <AnimatePresence>
                {activePhoto && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActivePhoto(null)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0, 0, 0, 0.85)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 9999,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            padding: '1.5rem',
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.92, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.92, opacity: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                position: 'relative',
                                maxWidth: '90vw',
                                maxHeight: '90vh',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => setActivePhoto(null)}
                                aria-label="Close photo"
                                style={{
                                    position: 'absolute',
                                    top: '1rem',
                                    right: '1rem',
                                    background: 'rgba(0,0,0,0.55)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '38px',
                                    height: '38px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    zIndex: 10,
                                    backdropFilter: 'blur(4px)',
                                }}
                            >
                                <X size={20} />
                            </button>
                            <img
                                src={activePhoto.url}
                                alt={activePhoto.title}
                                style={{
                                    width: 'auto',
                                    height: 'auto',
                                    maxWidth: '90vw',
                                    maxHeight: '88vh',
                                    display: 'block',
                                    objectFit: 'contain',
                                }}
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    )
}
