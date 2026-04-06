import { memo } from 'react'
import { MIN_POPULATION, MAX_POPULATION } from '../simulation'

const MAX_DOTS = 48
const DOT_W = 284, DOT_H = 60
const DOT_COLS = Math.ceil(Math.sqrt(MAX_DOTS * (DOT_W / DOT_H)))
const DOT_CW = DOT_W / DOT_COLS
const DOT_CH = DOT_H / Math.ceil(MAX_DOTS / DOT_COLS)

// Fixed dot positions with slight jitter
const DOT_POSITIONS = Array.from({ length: MAX_DOTS }, (_, i) => {
    const col = i % DOT_COLS
    const row = Math.floor(i / DOT_COLS)
    const jx = ((i * 7 + 3) % 11 - 5) / 5 * (DOT_CW / 2 - 4)
    const jy = ((i * 13 + 5) % 9  - 4) / 4 * (DOT_CH / 2 - 4)
    const r  = 2.4 + ((i * 17 + 7) % 5) * 0.18   // slight size variation
    return { cx: DOT_CW * (col + 0.5) + jx, cy: DOT_CH * (row + 0.5) + jy, r }
})

// Deterministic pseudo-random allele assignment — stable regardless of numActive/alleleFreq changes
const _shuffle = Array.from({ length: MAX_DOTS }, (_, i) => i)
    .sort((a, b) => Math.sin(a * 127.1 + 311.7) - Math.sin(b * 127.1 + 311.7))
const DOT_ALLELE_RANK = new Array(MAX_DOTS)
_shuffle.forEach((dotIdx, rank) => { DOT_ALLELE_RANK[dotIdx] = rank })

// Allele A = dark forest green, Allele B = warm tan
const COLOR_A = '#354024'
const COLOR_B = '#9E856A'

function BottleneckFunnel({ populationSize, alleleFreq }) {
    const logMin = Math.log(MIN_POPULATION)
    const logMax = Math.log(MAX_POPULATION)
    const t = (Math.log(Math.max(MIN_POPULATION, populationSize)) - logMin) / (logMax - logMin)
    const numActive = Math.round(3 + t * (MAX_DOTS - 3))
    const numA = Math.round(numActive * alleleFreq)

    return (
        <div className="bottleneck-wrap">
            <div className="bottleneck-header">
                <span className="bottleneck-label">Population</span>
                <span className="bottleneck-count">
                    2N&thinsp;=&thinsp;{(2 * populationSize).toLocaleString()}
                </span>
            </div>
            <svg viewBox={`0 0 ${DOT_W} ${DOT_H}`} width="100%" height={DOT_H}
                aria-hidden="true" className="bottleneck-svg">
                <rect x="0" y="0" width={DOT_W} height={DOT_H} rx="8"
                    fill="#CFBB99" fillOpacity="0.12" />
                {DOT_POSITIONS.map((d, i) => {
                    const rank = DOT_ALLELE_RANK[i]
                    const isActive = rank < numActive
                    const isA = rank < numA
                    const color = isA ? COLOR_A : COLOR_B
                    return (
                        <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={color}
                            style={{
                                opacity: isActive ? (isA ? 0.85 : 0.65) : 0.04,
                                transition: `opacity 0.35s ease ${(i % DOT_COLS) * 12}ms, fill 0.4s ease`,
                            }}
                        />
                    )
                })}
            </svg>
            <div className="allele-legend">
                <span className="allele-legend-item">
                    <span className="allele-swatch" style={{ background: COLOR_A }} />
                    Allele A&ensp;{(alleleFreq * 100).toFixed(0)}%
                </span>
                <span className="allele-legend-sep">·</span>
                <span className="allele-legend-item">
                    <span className="allele-swatch" style={{ background: COLOR_B }} />
                    Allele B&ensp;{((1 - alleleFreq) * 100).toFixed(0)}%
                </span>
            </div>
        </div>
    )
}

export default memo(BottleneckFunnel)
