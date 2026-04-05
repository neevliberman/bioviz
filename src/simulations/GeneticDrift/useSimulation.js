import { useState } from 'react'
import { runDrift, outcomeColor, outcomeClass } from './simulation'

const MAX_RUNS = 5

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
            setRuns(prev => [...prev.slice(-(MAX_RUNS - 1)), {
                id: Date.now(),
                data,
                params: { alleleFreq, numGenerations, populationSize },
                lastFreq,
                fixationGen,
                color: outcomeColor(lastFreq),
                cls: outcomeClass(lastFreq),
            }])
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
