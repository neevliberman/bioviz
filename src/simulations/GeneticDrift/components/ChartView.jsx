import { useRef, useState, useEffect, useCallback } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { niceXTicks } from '../simulation'

const MARGINS = { top: 16, right: 64, left: 8, bottom: 32 }
const Y_AXIS_WIDTH = 40
// These must exactly match what Recharts renders — used for p-line positioning
const PLOT_LEFT   = MARGINS.left + Y_AXIS_WIDTH   // 48
const PLOT_TOP    = MARGINS.top                    // 16

const TICK_STYLE = { fill: '#5C5030', fontSize: 13, fontFamily: 'Georgia, serif' }
const TICK = TICK_STYLE
const Y_TICKS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]

// Custom tick that only renders if its value is in the allowed set.
// Prevents Recharts from sneaking in domain-boundary ticks (0, 1) that
// we didn't ask for.
function FilteredTick({ x, y, payload, maxGen }) {
    const allowed = niceXTicks(maxGen)
    if (!allowed.includes(payload.value)) return null
    return (
        <text x={x} y={y} dy={16} textAnchor="middle"
            fill={TICK_STYLE.fill} fontSize={TICK_STYLE.fontSize}
            fontFamily={TICK_STYLE.fontFamily}>
            {payload.value.toLocaleString()}
        </text>
    )
}

// ── Tooltip ──────────────────────────────────────────────────────
function ChartTooltip({ active, payload }) {
    if (!active || !payload?.length) return null
    const entry = payload.find(p => p.name === 'current') ?? payload[0]
    if (!entry) return null
    const { gen, freq } = entry.payload
    return (
        <div className="chart-tooltip">
            <div className="chart-tooltip-gen">Generation {gen}</div>
            <div className="chart-tooltip-freq">freq = {freq.toFixed(4)}</div>
        </div>
    )
}

// ── Draggable p₀ line ──────────────────────────────────────────
function DraggablePLine({ plotLeft, plotTop, plotWidth, plotHeight, alleleFreq, onAlleleFreqChange, containerRef }) {
    const isDragging  = useRef(false)
    const freqRef     = useRef(alleleFreq)
    const wrapperRef  = useRef(null)
    const freqTextRef = useRef(null)
    const rafPending  = useRef(false)
    const [hovered, setHovered] = useState(false)

    const calcY = useCallback((f) => plotTop + plotHeight * (1 - f), [plotTop, plotHeight])

    const moveToFreq = useCallback((f) => {
        freqRef.current = f
        if (wrapperRef.current)  wrapperRef.current.style.top  = `${calcY(f) - 12}px`
        if (freqTextRef.current) freqTextRef.current.textContent = f.toFixed(2)
    }, [calcY])

    // Sync DOM when prop or layout changes (not during drag)
    useEffect(() => {
        if (!isDragging.current) moveToFreq(alleleFreq)
    }, [alleleFreq, moveToFreq])

    useEffect(() => {
        const freqFromEvent = (e) => {
            const rect = containerRef.current?.getBoundingClientRect()
            if (!rect) return freqRef.current
            const relY   = e.clientY - rect.top
            const clamped = Math.max(plotTop, Math.min(plotTop + plotHeight, relY))
            return Math.min(0.99, Math.max(0.01, 1 - (clamped - plotTop) / plotHeight))
        }

        const onMove = (e) => {
            if (!isDragging.current) return
            const f = freqFromEvent(e)
            moveToFreq(f)
            // One RAF per frame — updates sidebar without hammering React
            if (!rafPending.current) {
                rafPending.current = true
                requestAnimationFrame(() => {
                    rafPending.current = false
                    onAlleleFreqChange(freqRef.current)
                })
            }
        }

        const onUp = (e) => {
            if (!isDragging.current) return
            isDragging.current = false
            rafPending.current = false
            const f = freqFromEvent(e)
            moveToFreq(f)
            onAlleleFreqChange(f)
        }

        document.addEventListener('mousemove', onMove)
        document.addEventListener('mouseup',   onUp)
        return () => {
            document.removeEventListener('mousemove', onMove)
            document.removeEventListener('mouseup',   onUp)
        }
    }, [plotTop, plotHeight, moveToFreq, onAlleleFreqChange, containerRef])

    const lineColor  = hovered ? '#354024' : '#6B7A40'
    const handleLeft = plotWidth / 2 - 22

    const startDrag = (e) => { isDragging.current = true; e.preventDefault(); e.stopPropagation() }
    const onEnter   = () => setHovered(true)
    const onLeave   = () => { if (!isDragging.current) setHovered(false) }

    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <div ref={wrapperRef} style={{
                position: 'absolute',
                left: plotLeft,
                top: calcY(alleleFreq) - 12,
                width: plotWidth + 72,
                height: 24,
                pointerEvents: 'none',
            }}>
                <div style={{
                    position: 'absolute', left: 0, top: 11,
                    width: plotWidth, height: 0,
                    borderTop: `1.5px dashed ${lineColor}`,
                    transition: 'border-color 0.12s',
                    pointerEvents: 'none',
                }} />
                <div style={{
                    position: 'absolute', left: 0, top: 3,
                    width: plotWidth, height: 18,
                    cursor: 'ns-resize', pointerEvents: 'all',
                }} onMouseDown={startDrag} onMouseEnter={onEnter} onMouseLeave={onLeave} />
                <div style={{
                    position: 'absolute', left: handleLeft, top: 2,
                    width: 44, height: 20,
                    background: hovered ? '#354024' : '#E5D7C4',
                    border: `1.5px solid ${lineColor}`, borderRadius: 5,
                    cursor: 'ns-resize', pointerEvents: 'all',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 3,
                    transition: 'background 0.12s, border-color 0.12s',
                }} onMouseDown={startDrag} onMouseEnter={onEnter} onMouseLeave={onLeave}>
                    {[0, 1, 2].map(i => (
                        <div key={i} style={{
                            width: 16, height: 1.5, borderRadius: 1,
                            background: hovered ? '#CFBB99' : '#889063',
                            transition: 'background 0.12s',
                        }} />
                    ))}
                </div>
                <div style={{
                    position: 'absolute', left: plotWidth + 6, top: 3,
                    color: lineColor, fontSize: 11.5, fontFamily: 'Georgia, serif',
                    pointerEvents: 'none', userSelect: 'none',
                    lineHeight: '18px', whiteSpace: 'nowrap',
                    transition: 'color 0.12s', fontWeight: hovered ? 700 : 400,
                }}>
                    p<sub style={{ fontSize: '0.7em', verticalAlign: 'baseline', lineHeight: 0 }}>0</sub>
                    =<span ref={freqTextRef}>{alleleFreq.toFixed(2)}</span>
                </div>
            </div>
        </div>
    )
}

// ── Main chart component ──────────────────────────────────────────
export default function ChartView({ runs, latestRun, numGenerations, alleleFreq, onAlleleFreqChange }) {
    const containerRef = useRef(null)
    const [plotBounds, setPlotBounds] = useState(null)

    // Read actual plot bounds from Recharts' SVG clipPath rect — the only reliable source
    const measurePlot = useCallback(() => {
        const svg = containerRef.current?.querySelector('svg')
        if (!svg) return
        const clipRect = svg.querySelector('defs clipPath rect')
        if (!clipRect) return
        const containerRect = containerRef.current.getBoundingClientRect()
        const cr = clipRect.getBoundingClientRect()
        setPlotBounds({
            left:   cr.left   - containerRect.left,
            top:    cr.top    - containerRect.top,
            width:  cr.width,
            height: cr.height,
        })
    }, [])

    useEffect(() => {
        const el = containerRef.current
        if (!el) return
        const ro = new ResizeObserver(() => {
            // Defer to after Recharts repaints
            requestAnimationFrame(measurePlot)
        })
        ro.observe(el)
        // Initial measure after first paint
        requestAnimationFrame(measurePlot)
        return () => ro.disconnect()
    }, [measurePlot])

    // Re-measure when numGenerations changes (axis re-renders)
    useEffect(() => {
        requestAnimationFrame(measurePlot)
    }, [numGenerations, measurePlot])

    const maxGen = numGenerations
    const { lastFreq, fixationGen, params, color } = latestRun ?? {}

    const plotLeft   = plotBounds?.left   ?? PLOT_LEFT
    const plotTop    = plotBounds?.top    ?? PLOT_TOP
    const plotWidth  = plotBounds?.width  ?? 0
    const plotHeight = plotBounds?.height ?? 0
    const hasPlotArea = plotWidth > 0 && plotHeight > 0

    const chartData = latestRun?.data ?? []

    return (
        <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={MARGINS}>
                    <XAxis dataKey="gen" type="number"
                        domain={[0, maxGen]}
                        ticks={niceXTicks(maxGen)}
                        tickFormatter={v => v.toLocaleString()}
                        interval={0}
                        stroke="#889063" tick={<FilteredTick maxGen={maxGen} />}
                        label={{ value: 'Generation', position: 'insideBottom', offset: -16, ...TICK }}
                    />
                    <YAxis domain={[0, 1]} width={Y_AXIS_WIDTH}
                        ticks={Y_TICKS}
                        interval={0}
                        stroke="#889063" tick={TICK}
                        tickFormatter={v => v.toFixed(1)}
                        label={{ value: 'Frequency', angle: -90, position: 'insideLeft', offset: 4, ...TICK }}
                    />
                    {latestRun && <Tooltip content={<ChartTooltip />} />}
                    <ReferenceLine y={0.5} stroke="#CFBB99" strokeDasharray="6 3"
                        label={{ value: 'p=0.5', position: 'right', fill: '#CFBB99', fontSize: 11 }} />
                    {latestRun && fixationGen !== null && fixationGen < params.numGenerations && (
                        <ReferenceLine x={fixationGen}
                            stroke={color} strokeDasharray="4 3" strokeOpacity={0.6}
                            label={{
                                value: `gen ${fixationGen.toLocaleString()}`,
                                position: lastFreq === 1 ? 'insideBottomRight' : 'insideTopRight',
                                fill: color, fontSize: 11, fontWeight: 600,
                            }}
                        />
                    )}
                    {runs.slice(0, -1).map((run, idx) => {
                        const opacity = 0.07 + (idx / Math.max(runs.length - 2, 1)) * 0.16
                        return (
                            <Line key={run.id} data={run.data} dataKey="freq" name={`run-${run.id}`}
                                dot={false} activeDot={false}
                                stroke={run.color} strokeWidth={1.2} strokeOpacity={opacity}
                                isAnimationActive={false}
                            />
                        )
                    })}
                    {latestRun && (
                        <Line key={latestRun.id} dataKey="freq" name="current"
                            dot={false} stroke={color} strokeWidth={2.5}
                            activeDot={{ r: 4, fill: color, stroke: '#E5D7C4', strokeWidth: 2 }}
                            isAnimationActive={true} animationDuration={700} animationEasing="ease-out"
                        />
                    )}
                </LineChart>
            </ResponsiveContainer>

            {!latestRun && hasPlotArea && (
                <div style={{
                    position: 'absolute',
                    left: plotLeft, top: plotTop,
                    width: plotWidth, height: plotHeight,
                    pointerEvents: 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <p style={{
                        color: '#A8956A', fontSize: 12.5, fontStyle: 'italic',
                        fontFamily: 'Georgia, serif', textAlign: 'center',
                        lineHeight: 1.8, userSelect: 'none',
                    }}>
                        Drag the p<sub style={{ fontSize: '0.7em' }}>0</sub> line to set starting frequency
                        <br />then run the simulation
                    </p>
                </div>
            )}

            {latestRun && hasPlotArea && (
                <div style={{
                    position: 'absolute',
                    left: plotLeft,
                    top: plotTop + plotHeight * (1 - latestRun.params.alleleFreq),
                    width: 8, height: 8,
                    borderRadius: '50%',
                    background: latestRun.color,
                    border: '2px solid #EDE0CC',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: 'none',
                    zIndex: 2,
                }} />
            )}

            {hasPlotArea && (
                <DraggablePLine
                    plotLeft={plotLeft} plotTop={plotTop}
                    plotWidth={plotWidth} plotHeight={plotHeight}
                    alleleFreq={alleleFreq} onAlleleFreqChange={onAlleleFreqChange}
                    containerRef={containerRef}
                />
            )}
        </div>
    )
}
