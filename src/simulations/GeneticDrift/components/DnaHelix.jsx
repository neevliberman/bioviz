import { useState, useEffect, useRef, memo } from 'react'

const W = 80, H = 110, CX = W / 2, AMP = 22, STRANDS = 7
const STEP = H / (STRANDS + 1)

function lerp(a, b, t) { return a + (b - a) * t }
function lerpRGB([r1, g1, b1], [r2, g2, b2], t) {
    return `rgb(${Math.round(lerp(r1,r2,t))},${Math.round(lerp(g1,g2,t))},${Math.round(lerp(b1,b2,t))})`
}

const C_BACK   = [207, 187, 153]  // #CFBB99 — tan (far)
const C_FRONT  = [53,  64,  36]   // #354024 — dark green (near)
const C_STRAND = [136, 144, 99]   // #889063 — mid olive

function DnaHelix() {
    const rafRef   = useRef(null)
    const startRef = useRef(null)
    const [phase, setPhase] = useState(0)

    useEffect(() => {
        const tick = (t) => {
            if (!startRef.current) startRef.current = t
            setPhase(((t - startRef.current) / 12000) * Math.PI * 2)
            rafRef.current = requestAnimationFrame(tick)
        }
        rafRef.current = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(rafRef.current)
    }, [])

    // Compute rung positions with true depth (z) values
    const rungs = Array.from({ length: STRANDS }, (_, i) => {
        const p = (i / STRANDS) * Math.PI * 2 + phase
        const x1 = CX + Math.sin(p) * AMP
        const x2 = CX - Math.sin(p) * AMP
        const z1 =  Math.cos(p)   // strand-1 depth  −1..1
        const z2 = -z1             // strand-2 depth (opposite)
        return { y: STEP * (i + 1), x1, x2, z1, z2 }
    })

    return (
        <svg className="dna-helix" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
            {/* ── Strand segments (drawn first, underneath circles) ── */}
            {rungs.slice(0, -1).map((r, i) => {
                const n  = rungs[i + 1]
                const t1 = ((r.z1 + n.z1) / 2 + 1) / 2   // depth 0..1 for strand 1
                const t2 = ((r.z2 + n.z2) / 2 + 1) / 2   // depth 0..1 for strand 2
                return (
                    <g key={i}>
                        <line x1={r.x2} y1={r.y} x2={n.x2} y2={n.y}
                            stroke={lerpRGB(C_BACK, C_STRAND, t2)}
                            strokeWidth={lerp(0.8, 2, t2)}
                            strokeLinecap="round" opacity={lerp(0.25, 0.8, t2)} />
                        <line x1={r.x1} y1={r.y} x2={n.x1} y2={n.y}
                            stroke={lerpRGB(C_BACK, C_STRAND, t1)}
                            strokeWidth={lerp(0.8, 2.5, t1)}
                            strokeLinecap="round" opacity={lerp(0.25, 1, t1)} />
                    </g>
                )
            })}

            {/* ── Per-rung: back circle → rung cross-bar → front circle ── */}
            {rungs.map((r, i) => {
                const s1Front = r.z1 >= r.z2
                const [fx, fz, bx, bz] = s1Front
                    ? [r.x1, r.z1, r.x2, r.z2]
                    : [r.x2, r.z2, r.x1, r.z1]
                const tf = (fz + 1) / 2   // ≥ 0.5 (front)
                const tb = (bz + 1) / 2   // < 0.5 (back)
                const rf = lerp(1.4, 4.2, tf)
                const rb = lerp(1.4, 4.2, tb)
                const tRung = (tf + tb) / 2

                return (
                    <g key={i}>
                        {/* Back circle */}
                        <circle cx={bx} cy={r.y} r={rb}
                            fill={lerpRGB(C_BACK, C_FRONT, tb)}
                            opacity={lerp(0.28, 0.6, tb)} />

                        {/* Cross-bar rung */}
                        <line x1={r.x1} y1={r.y} x2={r.x2} y2={r.y}
                            stroke={lerpRGB(C_BACK, C_STRAND, tRung)}
                            strokeWidth={lerp(0.8, 2.2, tRung)}
                            strokeLinecap="round"
                            opacity={lerp(0.25, 0.75, tRung)} />

                        {/* Front circle */}
                        <circle cx={fx} cy={r.y} r={rf}
                            fill={lerpRGB(C_BACK, C_FRONT, tf)}
                            opacity={lerp(0.6, 1, tf)} />

                        {/* Specular highlight — simulates sphere */}
                        <circle
                            cx={fx - rf * 0.28} cy={r.y - rf * 0.28}
                            r={rf * 0.38}
                            fill="white" opacity={lerp(0, 0.38, tf)} />
                    </g>
                )
            })}
        </svg>
    )
}

export default memo(DnaHelix)
