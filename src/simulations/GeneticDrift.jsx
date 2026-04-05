import { useState, useRef } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import './GeneticDrift.css'

const MIN_POPULATION = 2
const MAX_POPULATION = 1000
const MIN_GENERATIONS = 1
const MAX_GENERATIONS = 1000
const NORMAL_APPROX_THRESHOLD = 30
const MAX_CHART_POINTS = 1000

/**
 * Simulates genetic drift using the Wright-Fisher model.
 * Each generation, every allele slot independently samples from the current
 * frequency — pure binomial sampling producing the Wright-Fisher random walk.
 */
function randomNormal() {
    const u1 = Math.random(), u2 = Math.random()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

function runDrift(populationSize, numGenerations, alleleFreq) {
    let freq = alleleFreq
    const totalAlleleSlots = 2 * populationSize
    const useApprox = populationSize >= NORMAL_APPROX_THRESHOLD
    const stride = Math.max(1, Math.floor(numGenerations / MAX_CHART_POINTS))
    const results = [{ gen: 0, freq }]

    for (let generation = 1; generation <= numGenerations; generation++) {
        let alleleCount
        if (useApprox) {
            const mean = totalAlleleSlots * freq
            const variance = totalAlleleSlots * freq * (1 - freq)
            alleleCount = Math.round(mean + Math.sqrt(variance) * randomNormal())
            alleleCount = Math.max(0, Math.min(totalAlleleSlots, alleleCount))
        } else {
            alleleCount = 0
            for (let slot = 0; slot < totalAlleleSlots; slot++) {
                if (Math.random() < freq) alleleCount++
            }
        }
        freq = alleleCount / totalAlleleSlots
        if (freq === 0 || freq === 1) {
            results.push({ gen: generation, freq })
            if (generation < numGenerations)
                results.push({ gen: numGenerations, freq, padded: true })
            break
        }
        if (generation % stride === 0) results.push({ gen: generation, freq })
    }
    return results
}

// ── DNA Helix ────────────────────────────────────────────────────
function DnaHelix() {
    const strands = 7
    const W = 80, H = 110
    const cx = W / 2
    const step = H / (strands + 1)
    const rungs = Array.from({ length: strands }, (_, i) => {
        const y = step * (i + 1)
        const phase = (i / strands) * Math.PI * 2
        const amp = 22
        const x1 = cx + Math.sin(phase) * amp
        const x2 = cx + Math.sin(phase + Math.PI) * amp
        const front = Math.sin(phase) > 0
        return { y, x1, x2, front }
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

// ── Population dot field ─────────────────────────────────────────
// Dot positions are fixed at module level — only opacity animates.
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

    // Amber at small N, forest green at large N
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
            <svg
                viewBox={`0 0 ${DOT_W} ${DOT_H}`}
                width="100%" height={DOT_H}
                aria-hidden="true"
                className="bottleneck-svg"
            >
                <rect x="0" y="0" width={DOT_W} height={DOT_H} rx="8" fill={dotColor} fillOpacity="0.06" />
                {DOT_POSITIONS.map((d, i) => (
                    <circle
                        key={i}
                        cx={d.cx} cy={d.cy} r={2.8}
                        fill={dotColor}
                        style={{
                            opacity: i < numActive ? 0.82 : 0.04,
                            // Stagger the transition delay by column position for a wave effect
                            transition: `opacity 0.35s ease ${(i % DOT_COLS) * 15}ms`,
                        }}
                    />
                ))}
            </svg>
        </div>
    )
}

// ── Info tooltip ─────────────────────────────────────────────────
const POPUP_WIDTH = 220
const POPUP_MARGIN = 8

function InfoTooltip({ content }) {
    const [pos, setPos] = useState(null)
    const btnRef = useRef(null)

    const show = () => {
        const rect = btnRef.current.getBoundingClientRect()
        const spaceRight = window.innerWidth - rect.right
        const fitsBelow = (window.innerHeight - rect.bottom) >= 120
        setPos({
            left: spaceRight >= POPUP_WIDTH + POPUP_MARGIN
                ? rect.right + POPUP_MARGIN
                : rect.left - POPUP_WIDTH - POPUP_MARGIN,
            top: fitsBelow ? rect.top : rect.bottom - 120,
        })
    }

    const hide = () => setPos(null)

    return (
        <span className="info-wrap">
            <button ref={btnRef} className="info-btn"
                onMouseEnter={show} onMouseLeave={hide}
                onFocus={show} onBlur={hide}
                aria-label="More information">?</button>
            {pos && (
                <span className="info-popup" style={{ left: pos.left, top: pos.top }}>
                    {content}
                </span>
            )}
        </span>
    )
}

// ── X-axis tick generation ───────────────────────────────────────
function niceXTicks(maxGen, targetCount = 5) {
    if (maxGen === 0) return [0]
    const rough = maxGen / targetCount
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
    const steps = [1, 2, 5, 10]
    const interval = steps.map(s => s * magnitude).find(s => s >= rough) ?? (10 * magnitude)
    const ticks = []
    for (let t = 0; t <= maxGen; t += interval) ticks.push(Math.round(t))
    const last = ticks[ticks.length - 1]
    if (last !== maxGen && (maxGen - last) > interval * 0.3) ticks.push(maxGen)
    else if (last !== maxGen) ticks[ticks.length - 1] = maxGen
    return ticks
}

// ── Chart tooltip ────────────────────────────────────────────────
function ChartTooltip({ active, payload }) {
    if (!active || !payload?.length) return null
    const { gen, freq } = payload[0].payload
    return (
        <div className="chart-tooltip">
            <div className="chart-tooltip-gen">Generation {gen}</div>
            <div className="chart-tooltip-freq">freq = {freq.toFixed(4)}</div>
        </div>
    )
}

// ── Slider with editable value badge ────────────────────────────
function SliderRow({ label, tooltip, value, min, max, step = 1, onChange, format }) {
    const [editing, setEditing] = useState(false)
    const [draft, setDraft] = useState('')
    const display = format ? format(value) : String(value)

    const commitDraft = () => {
        const parsed = step < 1 ? parseFloat(draft) : parseInt(draft, 10)
        if (!isNaN(parsed)) {
            const clamped = Math.min(max, Math.max(min, parsed))
            const snapped = step < 1 ? Math.round(clamped / step) * step : clamped
            onChange({ target: { value: String(snapped) } })
        }
        setEditing(false)
    }

    return (
        <div className="slider-group">
            <div className="slider-label-row">
                <span className="slider-label">
                    {label}
                    <InfoTooltip content={tooltip} />
                </span>
                {editing ? (
                    <input
                        className="slider-value-input"
                        type="number"
                        min={min} max={max} step={step}
                        value={draft}
                        onChange={e => setDraft(e.target.value)}
                        onBlur={commitDraft}
                        onKeyDown={e => {
                            if (e.key === 'Enter') commitDraft()
                            if (e.key === 'Escape') setEditing(false)
                        }}
                        autoFocus
                    />
                ) : (
                    <span
                        className="slider-value editable"
                        title="Click to type a value"
                        onClick={() => { setDraft(display); setEditing(true) }}
                    >
                        {display}
                    </span>
                )}
            </div>
            <input
                type="range" className="slider-input"
                min={min} max={max} step={step} value={value}
                onChange={onChange}
            />
            <div className="slider-range-labels">
                <span>{step < 1 ? Number(min).toFixed(2) : min}</span>
                <span>{step < 1 ? Number(max).toFixed(2) : max}</span>
            </div>
        </div>
    )
}

// ── Main component ───────────────────────────────────────────────
function GeneticDrift() {
    const [populationSize, setPopulationSize] = useState(100)
    const [numGenerations, setNumGenerations] = useState(200)
    const [alleleFreq, setAlleleFreq] = useState(0.5)
    const [data, setData] = useState([])
    const [chartKey, setChartKey] = useState(0)
    const [runAlleleFreq, setRunAlleleFreq] = useState(null)
    const [runNumGenerations, setRunNumGenerations] = useState(null)
    const [isRunning, setIsRunning] = useState(false)

    const lastFreq = data.length > 0 ? data[data.length - 1].freq : null
    const generationsRan = data.length > 0 ? data.length - 1 : null
    const fixationGen = (lastFreq === 0 || lastFreq === 1)
        ? data.find(d => d.freq === lastFreq && !d.padded)?.gen ?? null
        : null

    const outcomeLabel =
        lastFreq === null ? null :
        lastFreq === 0 ? "Allele lost — frequency reached 0. Eliminated from the gene pool by chance." :
        lastFreq === 1 ? "Allele fixed — frequency reached 1. Now carried by every individual." :
        `Still segregating — frequency after ${generationsRan} generations: ${lastFreq.toFixed(4)}`

    const outcomeClass =
        lastFreq === 0 ? "result-lost" :
        lastFreq === 1 ? "result-fixed" :
        "result-segregating"

    const chartLineColor =
        lastFreq === 1 ? '#2E6644' :
        lastFreq === 0 ? '#7A2828' :
        '#354024'

    const handleRun = () => {
        setIsRunning(true)
        setTimeout(() => {
            setRunAlleleFreq(alleleFreq)
            setRunNumGenerations(numGenerations)
            setData(runDrift(populationSize, numGenerations, alleleFreq))
            setChartKey(k => k + 1)
            setIsRunning(false)
        }, 0)
    }

    const Ne = 2 * populationSize
    const variancePerGen = (alleleFreq * (1 - alleleFreq) / Ne).toFixed(5)

    return (
        <div className="page">
            <aside className="panel-left">

                <div className="panel-header">
                    <div className="panel-header-top">
                        <div>
                            <div className="panel-eyebrow">Wright-Fisher Model</div>
                            <h1 className="panel-title">Genetic Drift</h1>
                            <p className="panel-desc">
                                Track a single allele through random generational sampling.
                                Watch chance alone reshape a population's gene pool.
                            </p>
                        </div>
                        <DnaHelix />
                    </div>
                </div>

                <div className="panel-controls">
                    <SliderRow
                        label="Population size"
                        tooltip="Number of diploid individuals (each carries 2 allele copies). Effective allele pool = 2N. Smaller populations drift faster — random sampling error is proportionally larger."
                        value={populationSize} min={MIN_POPULATION} max={MAX_POPULATION}
                        onChange={e => setPopulationSize(Number(e.target.value))}
                    />
                    <BottleneckFunnel populationSize={populationSize} />
                    <SliderRow
                        label="Generations"
                        tooltip="How many generations to simulate. If the allele reaches frequency 0 or 1 (fixation or loss), the simulation stops early."
                        value={numGenerations} min={MIN_GENERATIONS} max={MAX_GENERATIONS}
                        onChange={e => setNumGenerations(Number(e.target.value))}
                    />
                    <SliderRow
                        label="Initial allele frequency"
                        tooltip="Starting proportion of individuals carrying this allele (p₀). At 0.5, the allele starts at equal footing. Rare alleles (near 0) are more likely to be lost by drift alone."
                        value={alleleFreq} format={v => v.toFixed(2)}
                        min={0.01} max={0.99} step={0.01}
                        onChange={e => setAlleleFreq(Number(e.target.value))}
                    />
                    <button className="run-btn" onClick={handleRun} disabled={isRunning}>
                        {isRunning ? "Running…" : "Run Simulation"}
                    </button>
                </div>

                <div className="stats-panel">
                    <div className="stats-title">
                        Parameters
                        <InfoTooltip content="These values describe the statistical properties of the current simulation setup, before running." />
                    </div>
                    <div className="stats-grid">
                        <div className="stat">
                            <div className="stat-label">
                                Effective alleles
                                <InfoTooltip content="2N — the total number of allele copies in the diploid population. Drift acts on this pool." />
                            </div>
                            <div className="stat-value">{2 * populationSize}</div>
                        </div>
                        <div className="stat">
                            <div className="stat-label">
                                Expected variance
                                <InfoTooltip content="p(1−p) / 2N — how much the allele frequency is expected to vary each generation by chance alone. Larger = faster drift." />
                            </div>
                            <div className="stat-value">{variancePerGen}</div>
                        </div>
                        <div className="stat">
                            <div className="stat-label">
                                Fixation prob.
                                <InfoTooltip content="Under pure drift, the probability that a new allele eventually fixes (takes over) equals its starting frequency p₀. So a rare allele starting at 0.05 has only a 5% chance of fixing." />
                            </div>
                            <div className="stat-value">{(alleleFreq * 100).toFixed(0)}%</div>
                        </div>
                        <div className="stat">
                            <div className="stat-label">
                                Expected fix. time
                                <InfoTooltip content="On average, an allele that does fix takes ~4N generations to do so. This is why large populations preserve genetic diversity much longer." />
                            </div>
                            <div className="stat-value">~{(4 * populationSize).toLocaleString()} gen</div>
                        </div>
                    </div>
                </div>

            </aside>

            <main className="panel-right">
                <div className="chart-header">
                    <div>
                        <div className="chart-title">Allele frequency over time</div>
                        <div className="chart-subtitle">
                            p(t) — tracking allele A through {numGenerations} generations of random sampling
                        </div>
                    </div>
                    {data.length > 0 && (
                        <div className={`outcome-badge ${outcomeClass}`}>
                            {lastFreq === 0 ? "Lost" : lastFreq === 1 ? "Fixed" : "Segregating"}
                        </div>
                    )}
                </div>

                <div className="chart-area">
                    {data.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart key={chartKey} data={data} margin={{ top: 16, right: 64, left: 8, bottom: 32 }}>
                                <XAxis
                                    dataKey="gen" type="number"
                                    domain={[0, runNumGenerations ?? 'auto']}
                                    stroke="#889063"
                                    ticks={niceXTicks(runNumGenerations ?? 0)}
                                    tick={{ fill: '#6B5B3E', fontSize: 12, fontFamily: 'Georgia, serif' }}
                                    label={{ value: 'Generation', position: 'insideBottom', offset: -16, fill: '#6B5B3E', fontSize: 13, fontFamily: 'Georgia, serif' }}
                                />
                                <YAxis
                                    domain={[0, 1]} stroke="#889063"
                                    tick={{ fill: '#6B5B3E', fontSize: 12, fontFamily: 'Georgia, serif' }}
                                    tickFormatter={v => v.toFixed(1)}
                                    label={{ value: 'Frequency', angle: -90, position: 'insideLeft', offset: 16, fill: '#6B5B3E', fontSize: 13, fontFamily: 'Georgia, serif' }}
                                />
                                <Tooltip content={<ChartTooltip />} />
                                <ReferenceLine y={0.5} stroke="#CFBB99" strokeDasharray="6 3"
                                    label={{ value: 'p=0.5', position: 'right', fill: '#CFBB99', fontSize: 11 }} />
                                {runAlleleFreq !== null && runAlleleFreq !== 0.5 && (
                                    <ReferenceLine y={runAlleleFreq} stroke="#889063" strokeDasharray="3 3"
                                        label={{ value: `p0=${runAlleleFreq.toFixed(2)}`, position: 'right', fill: '#889063', fontSize: 11 }} />
                                )}
                                {fixationGen !== null && fixationGen < runNumGenerations && (
                                    <ReferenceLine
                                        x={fixationGen}
                                        stroke={chartLineColor} strokeDasharray="4 3" strokeOpacity={0.6}
                                        label={{
                                            value: `gen ${fixationGen.toLocaleString()}`,
                                            position: lastFreq === 1 ? 'insideBottomRight' : 'insideTopRight',
                                            fill: chartLineColor, fontSize: 11, fontWeight: 600
                                        }}
                                    />
                                )}
                                <Line
                                    dataKey="freq" stroke={chartLineColor} strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4, fill: chartLineColor, stroke: '#E5D7C4', strokeWidth: 2 }}
                                    isAnimationActive={true} animationDuration={700} animationEasing="ease-out"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="chart-empty">
                            <div className="chart-empty-icon">⌇</div>
                            <div className="chart-empty-text">Configure parameters and run the simulation</div>
                        </div>
                    )}
                </div>

                {outcomeLabel && (
                    <div className={`result-bar ${outcomeClass}`}>{outcomeLabel}</div>
                )}
            </main>
        </div>
    )
}

export default GeneticDrift
