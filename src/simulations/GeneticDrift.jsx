import { useState } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

function runDrift(p, g, f) {
    let freq = f
    let results = [{ gen: 0, freq: freq }]
    for (let i = 0; i < g; i++) {
        let heads = 0
        for (let j = 0; j < p; j++) {
            if (Math.random() < freq) heads++
        }
        freq = heads / p
        results.push({ gen: i, freq: freq })
        if (freq == 0 || freq == 1) break
    }
    return results
}

function GeneticDrift() {
    const [population, setPopulation] = useState(2)
    const [generations, setGenerations] = useState(0)
    const [frequency, setFrequency] = useState(0.5)
    const [data, setData] = useState([])

    return (
        <div>
            <h1>Bio Viz</h1>
            <p>My biology visualizations</p>

            <input
                type="range"
                min={2}
                max={1000}
                value={population}
                onChange={(e) => setPopulation(Number(e.target.value))}
            />
            <input
                type="range"
                min={0}
                max={1000}
                value={generations}
                onChange={(e) => setGenerations(Number(e.target.value))}
            />
            <input
                type="range"
                min={0.00}
                max={1.00}
                step={0.01}
                value={frequency}
                onChange={(e) => setFrequency(Number(e.target.value))}
            />
            <button onClick={() => setData(runDrift(population, generations, frequency))}>
                Run Simulation
            </button>
            <p>Simulating a population of {population} over {generations} generations.</p>
            {data.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data}>
                        <XAxis dataKey="gen" />
                        <YAxis domain={[0, 1]} />
                        <Tooltip />
                        <Line dataKey="freq" dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            )}
            {data.length > 0 && (
                <p>
                    {data[data.length - 1].freq === 0
                        ? "Allele lost"
                        : data[data.length - 1].freq === 1
                            ? "Allele fixed"
                            : "Still segregating"}
                </p>
            )}
        </div>
    )
}

export default GeneticDrift
