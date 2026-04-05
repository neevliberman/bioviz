import { memo } from 'react'
import { MIN_POPULATION, MAX_POPULATION } from '../simulation'

const MAX_DOTS = 48
const DOT_W = 284, DOT_H = 52
const DOT_COLS = Math.ceil(Math.sqrt(MAX_DOTS * (DOT_W / DOT_H)))
const DOT_CW = DOT_W / DOT_COLS
const DOT_CH = DOT_H / Math.ceil(MAX_DOTS / DOT_COLS)
const DOT_POSITIONS = Array.from({ length: MAX_DOTS }, (_, i) => {
    const col = i % DOT_COLS
    const row = Math.floor(i / DOT_COLS)
    const jx = ((i * 7 + 3) % 11 - 5) / 5 * (DOT_CW / 2 - 3.5)
    const jy = ((i * 13 + 5) % 9 - 4) / 4 * (DOT_CH / 2 - 3.5)
    return { cx: DOT_CW * (col + 0.5) + jx, cy: DOT_CH * (row + 0.5) + jy }
})

function BottleneckFunnel({ populationSize }) {
    const logMin = Math.log(MIN_POPULATION)
    const logMax = Math.log(MAX_POPULATION)
    const t = (Math.log(Math.max(MIN_POPULATION, populationSize)) - logMin) / (logMax - logMin)
    const numActive = Math.round(3 + t * (MAX_DOTS - 3))
    const r = Math.round(180 + t * (46 - 180))
    const g = Math.round(110 + t * (100 - 110))
    const b = Math.round(35  + t * (55  - 35))
    const dotColor = `rgb(${r},${g},${b})`

    return (
        <div className="bottleneck-wrap">
            <div className="bottleneck-header">
                <span className="bottleneck-label">Population</span>
                <span className="bottleneck-count" style={{ color: dotColor }}>
                    2N&thinsp;=&thinsp;{(2 * populationSize).toLocaleString()}
                </span>
            </div>
            <svg viewBox={`0 0 ${DOT_W} ${DOT_H}`} width="100%" height={DOT_H}
                aria-hidden="true" className="bottleneck-svg">
                <rect x="0" y="0" width={DOT_W} height={DOT_H} rx="8" fill={dotColor} fillOpacity="0.06" />
                {DOT_POSITIONS.map((d, i) => (
                    <circle key={i} cx={d.cx} cy={d.cy} r={2.8} fill={dotColor}
                        style={{
                            opacity: i < numActive ? 0.82 : 0.04,
                            transition: `opacity 0.35s ease ${(i % DOT_COLS) * 15}ms`,
                        }}
                    />
                ))}
            </svg>
        </div>
    )
}

export default memo(BottleneckFunnel)
