import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { niceXTicks } from '../simulation'

const TICK = { fill: '#6B5B3E', fontSize: 12, fontFamily: 'Georgia, serif' }

function ChartTooltip({ active, payload }) {
    if (!active || !payload?.length) return null
    const entry = payload.find(p => p.name === 'current') ?? payload[0]
    const { gen, freq } = entry.payload
    return (
        <div className="chart-tooltip">
            <div className="chart-tooltip-gen">Generation {gen}</div>
            <div className="chart-tooltip-freq">freq = {freq.toFixed(4)}</div>
        </div>
    )
}

export default function ChartView({ runs, latestRun }) {
    if (!latestRun) {
        return (
            <div className="chart-empty">
                <div className="chart-empty-icon">⌇</div>
                <div className="chart-empty-text">Configure parameters and run the simulation</div>
            </div>
        )
    }

    const { lastFreq, fixationGen, params, color } = latestRun
    const maxGen = Math.max(...runs.map(r => r.params.numGenerations))

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={latestRun.data} margin={{ top: 16, right: 64, left: 8, bottom: 32 }}>
                <XAxis dataKey="gen" type="number"
                    domain={[0, maxGen]}
                    ticks={niceXTicks(maxGen)}
                    stroke="#889063" tick={TICK}
                    label={{ value: 'Generation', position: 'insideBottom', offset: -16, ...TICK, fontSize: 13 }}
                />
                <YAxis domain={[0, 1]} stroke="#889063" tick={TICK}
                    tickFormatter={v => v.toFixed(1)}
                    label={{ value: 'Frequency', angle: -90, position: 'insideLeft', offset: 16, ...TICK, fontSize: 13 }}
                />
                <Tooltip content={<ChartTooltip />} />
                <ReferenceLine y={0.5} stroke="#CFBB99" strokeDasharray="6 3"
                    label={{ value: 'p=0.5', position: 'right', fill: '#CFBB99', fontSize: 11 }} />
                {params.alleleFreq !== 0.5 && (
                    <ReferenceLine y={params.alleleFreq} stroke="#889063" strokeDasharray="3 3"
                        label={{ value: `p₀=${params.alleleFreq.toFixed(2)}`, position: 'right', fill: '#889063', fontSize: 11 }} />
                )}
                {fixationGen !== null && fixationGen < params.numGenerations && (
                    <ReferenceLine x={fixationGen}
                        stroke={color} strokeDasharray="4 3" strokeOpacity={0.6}
                        label={{
                            value: `gen ${fixationGen.toLocaleString()}`,
                            position: lastFreq === 1 ? 'insideBottomRight' : 'insideTopRight',
                            fill: color, fontSize: 11, fontWeight: 600,
                        }}
                    />
                )}
                {runs.slice(0, -1).map(run => (
                    <Line key={run.id} data={run.data} dataKey="freq" name={`run-${run.id}`}
                        dot={false} activeDot={false}
                        stroke={run.color} strokeWidth={1} strokeOpacity={0.2}
                        isAnimationActive={false}
                    />
                ))}
                <Line key={latestRun.id} dataKey="freq" name="current"
                    dot={false} stroke={color} strokeWidth={2.5}
                    activeDot={{ r: 4, fill: color, stroke: '#E5D7C4', strokeWidth: 2 }}
                    isAnimationActive={true} animationDuration={700} animationEasing="ease-out"
                />
            </LineChart>
        </ResponsiveContainer>
    )
}
