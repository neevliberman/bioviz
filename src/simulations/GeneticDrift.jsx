import { useState, useRef } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import './GeneticDrift.css'

/**
 * Simulates genetic drift using the Wright-Fisher model.
 *
 * Each generation, every allele slot in the new population independently
 * "samples" from the current generation with probability = current frequency.
 * This binomial sampling is what causes random walk behavior in allele frequency.
 *
 * @param {number} populationSize - Number of diploid individuals
 * @param {number} numGenerations - Max generations to simulate
 * @param {number} alleleFreq - Starting frequency [0.01, 0.99]
 * @returns {Array<{gen: number, freq: number}>}
 */
function runDrift(populationSize, numGenerations, alleleFreq) {
    let freq = alleleFreq
    const results = [{ gen: 0, freq }]
    const totalAlleleSlots = 2 * populationSize

    for (let generation = 1; generation <= numGenerations; generation++) {
        let alleleCount = 0
        for (let slot = 0; slot < totalAlleleSlots; slot++) {
            if (Math.random() < freq) alleleCount++
        }
        freq = alleleCount / totalAlleleSlots
        results.push({ gen: generation, freq })
        if (freq === 0 || freq === 1) break
    }
    return results
}

// ── Tooltip component for biological/math concepts ────────────────
function InfoTooltip({ content }) {
    const [visible, setVisible] = useState(false)
    const ref = useRef(null)
    return (
        <span className="info-wrap" ref={ref}>
            <button
                className="info-btn"
                onMouseEnter={() => setVisible(true)}
                onMouseLeave={() => setVisible(false)}
                onFocus={() => setVisible(true)}
                onBlur={() => setVisible(false)}
                aria-label="More information"
            >?</button>
            {visible && <span className="info-popup">{content}</span>}
        </span>
    )
}

// ── Custom chart tooltip ──────────────────────────────────────────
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

// ── Slider ────────────────────────────────────────────────────────
function SliderRow({ label, tooltip, value, display, min, max, step = 1, onChange }) {
    return (
        <div className="slider-group">
            <div className="slider-label-row">
                <span className="slider-label">
                    {label}
                    <InfoTooltip content={tooltip} />
                </span>
                <span className="slider-value">{display ?? value}</span>
            </div>
            <input
                type="range"
                className="slider-input"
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

// ── Main component ────────────────────────────────────────────────
function GeneticDrift() {
    const [populationSize, setPopulationSize] = useState(100)
    const [numGenerations, setNumGenerations] = useState(200)
    const [alleleFreq, setAlleleFreq] = useState(0.5)
    const [data, setData] = useState([])
    const [chartKey, setChartKey] = useState(0)

    const lastFreq = data.length > 0 ? data[data.length - 1].freq : null
    const generationsRan = data.length > 0 ? data.length - 1 : null

    const outcomeLabel =
        lastFreq === null ? null :
        lastFreq === 0 ? "Allele lost — frequency reached 0. Eliminated from the gene pool by chance." :
        lastFreq === 1 ? "Allele fixed — frequency reached 1. Now carried by every individual." :
        `Still segregating — frequency after ${generationsRan} generations: ${lastFreq.toFixed(4)}`

    const outcomeClass =
        lastFreq === 0 ? "result-lost" :
        lastFreq === 1 ? "result-fixed" :
        "result-segregating"

    const handleRun = () => {
        setData(runDrift(populationSize, numGenerations, alleleFreq))
        setChartKey(k => k + 1)
    }

    // Effective population size for variance display
    const Ne = 2 * populationSize
    const variancePerGen = (alleleFreq * (1 - alleleFreq) / Ne).toFixed(5)

    return (
        <div className="page">

            {/* ── Left panel: controls ── */}
            <aside className="panel-left">

                <div className="panel-header">
                    <div className="panel-eyebrow">Wright-Fisher Model</div>
                    <h1 className="panel-title">Genetic Drift</h1>
                    <p className="panel-desc">
                        Track a single allele through random generational sampling.
                        Watch chance alone reshape a population's gene pool.
                    </p>
                </div>

                <div className="panel-controls">
                    <SliderRow
                        label="Population size"
                        tooltip="Number of diploid individuals (each carries 2 allele copies). Effective allele pool = 2N. Smaller populations drift faster — random sampling error is proportionally larger."
                        value={populationSize}
                        min={2} max={1000}
                        onChange={e => setPopulationSize(Number(e.target.value))}
                    />
                    <SliderRow
                        label="Generations"
                        tooltip="How many generations to simulate. If the allele reaches frequency 0 or 1 (fixation or loss), the simulation stops early."
                        value={numGenerations}
                        min={1} max={1000}
                        onChange={e => setNumGenerations(Number(e.target.value))}
                    />
                    <SliderRow
                        label="Initial allele frequency"
                        tooltip="Starting proportion of individuals carrying this allele (p₀). At 0.5, the allele starts at equal footing. Rare alleles (near 0) are more likely to be lost by drift alone."
                        value={alleleFreq}
                        display={alleleFreq.toFixed(2)}
                        min={0.01} max={0.99} step={0.01}
                        onChange={e => setAlleleFreq(Number(e.target.value))}
                    />

                    <button className="run-btn" onClick={handleRun}>
                        Run Simulation
                    </button>
                </div>

                {/* ── Stats panel ── */}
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

            {/* ── Right panel: chart ── */}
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
                            <LineChart
                                key={chartKey}
                                data={data}
                                margin={{ top: 16, right: 24, left: 8, bottom: 32 }}
                            >
                                <XAxis
                                    dataKey="gen"
                                    stroke="#889063"
                                    tick={{ fill: '#889063', fontSize: 11, fontFamily: 'Georgia, serif' }}
                                    label={{ value: 'Generation', position: 'insideBottom', offset: -16, fill: '#889063', fontSize: 12, fontFamily: 'Georgia, serif' }}
                                />
                                <YAxis
                                    domain={[0, 1]}
                                    stroke="#889063"
                                    tick={{ fill: '#889063', fontSize: 11, fontFamily: 'Georgia, serif' }}
                                    tickFormatter={v => v.toFixed(1)}
                                    label={{ value: 'Frequency', angle: -90, position: 'insideLeft', offset: 16, fill: '#889063', fontSize: 12, fontFamily: 'Georgia, serif' }}
                                />
                                <Tooltip content={<ChartTooltip />} />
                                <ReferenceLine
                                    y={0.5}
                                    stroke="#CFBB99"
                                    strokeDasharray="6 3"
                                    label={{ value: 'p=0.5', position: 'right', fill: '#CFBB99', fontSize: 10 }}
                                />
                                <ReferenceLine
                                    y={alleleFreq}
                                    stroke="#889063"
                                    strokeDasharray="3 3"
                                    label={{ value: `p₀=${alleleFreq.toFixed(2)}`, position: 'right', fill: '#889063', fontSize: 10 }}
                                />
                                <Line
                                    dataKey="freq"
                                    stroke="#354024"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4, fill: '#354024', stroke: '#E5D7C4', strokeWidth: 2 }}
                                    isAnimationActive={true}
                                    animationDuration={700}
                                    animationEasing="ease-out"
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
                    <div className={`result-bar ${outcomeClass}`}>
                        {outcomeLabel}
                    </div>
                )}

            </main>
        </div>
    )
}

export default GeneticDrift
