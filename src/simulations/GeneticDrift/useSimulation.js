import { useState } from 'react'
import { runDrift, outcomeColor, outcomeClass } from './simulation'

const MAX_RUNS = 4

export function useSimulation() {
    const [populationSize, setPopulationSize] = useState(100)
    const [numGenerations, setNumGenerations] = useState(200)
    const [alleleFreq, setAlleleFreq] = useState(0.5)
    const [runs, setRuns] = useState([])
    const [isRunning, setIsRunning] = useState(false)

    const run = () => {
        setIsRunning(true)
        setTimeout(() => {
            const data = runDrift(populationSize, numGenerations, alleleFreq)
            const lastFreq = data[data.length - 1].freq
            const fixationGen = (lastFreq === 0 || lastFreq === 1)
                ? data.find(d => d.freq === lastFreq && !d.padded)?.gen ?? null
                : null
            const newRun = {
                id: Date.now(),
                data,
                params: { alleleFreq, numGenerations, populationSize },
                lastFreq,
                fixationGen,
                color: outcomeColor(lastFreq),
                cls: outcomeClass(lastFreq),
            }
            setRuns(prev => {
                // Only keep runs with identical parameters — these are true stochastic replicates.
                // Any parameter change drops mismatched history to avoid comparing apples to oranges.
                const compatible = prev.filter(r =>
                    r.params.numGenerations === numGenerations &&
                    r.params.populationSize === populationSize &&
                    Math.abs(r.params.alleleFreq - alleleFreq) < 0.001
                )
                return [...compatible.slice(-(MAX_RUNS - 1)), newRun]
            })
            setIsRunning(false)
        }, 0)
    }

    return {
        populationSize, setPopulationSize,
        numGenerations, setNumGenerations,
        alleleFreq, setAlleleFreq,
        runs,
        latestRun: runs[runs.length - 1] ?? null,
        isRunning,
        run,
        clearRuns: () => setRuns([]),
    }
}
