import { memo } from 'react'

const STRANDS = 7
const W = 80, H = 110

function DnaHelix() {
    const cx = W / 2
    const step = H / (STRANDS + 1)
    const rungs = Array.from({ length: STRANDS }, (_, i) => {
        const phase = (i / STRANDS) * Math.PI * 2
        const amp = 22
        const x1 = cx + Math.sin(phase) * amp
        const x2 = cx + Math.sin(phase + Math.PI) * amp
        return { y: step * (i + 1), x1, x2, front: Math.sin(phase) > 0 }
    })
    const points1 = rungs.map(r => `${r.x1},${r.y}`).join(' ')
    const points2 = rungs.map(r => `${r.x2},${r.y}`).join(' ')

    return (
        <svg className="dna-helix" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
            <polyline points={points2} fill="none" stroke="#CFBB99" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            {rungs.filter(r => !r.front).map((r, i) => (
                <line key={i} x1={r.x1} y1={r.y} x2={r.x2} y2={r.y}
                    stroke="#CFBB99" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
            ))}
            <polyline points={points1} fill="none" stroke="#889063" strokeWidth="2.5" strokeLinecap="round" />
            {rungs.filter(r => r.front).map((r, i) => (
                <line key={i} x1={r.x1} y1={r.y} x2={r.x2} y2={r.y}
                    stroke="#889063" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            ))}
            {rungs.map((r, i) => (
                <g key={i}>
                    <circle cx={r.x1} cy={r.y} r="3" fill={r.front ? "#354024" : "#CFBB99"} opacity={r.front ? 1 : 0.5} />
                    <circle cx={r.x2} cy={r.y} r="3" fill={r.front ? "#CFBB99" : "#354024"} opacity={r.front ? 0.5 : 1} />
                </g>
            ))}
        </svg>
    )
}

export default memo(DnaHelix)
