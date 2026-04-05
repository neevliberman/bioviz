import { useSimulation } from './useSimulation'
import { MIN_POPULATION, MAX_POPULATION, MIN_GENERATIONS, MAX_GENERATIONS } from './simulation'
import DnaHelix from './components/DnaHelix'
import BottleneckFunnel from './components/BottleneckFunnel'
import SliderRow from './components/SliderRow'
import StatsPanel from './components/StatsPanel'
import ChartView from './components/ChartView'
import './GeneticDrift.css'

function outcomeLabel(lastFreq, generationsRan) {
    if (lastFreq === 0) return 'Allele lost — frequency reached 0. Eliminated from the gene pool by chance.'
    if (lastFreq === 1) return 'Allele fixed — frequency reached 1. Now carried by every individual.'
    return `Still segregating — frequency after ${generationsRan} generations: ${lastFreq.toFixed(4)}`
}

function outcomeBadgeText(lastFreq) {
    if (lastFreq === 0) return 'Lost'
    if (lastFreq === 1) return 'Fixed'
    return 'Segregating'
}

export default function GeneticDrift() {
    const {
        populationSize, setPopulationSize,
        numGenerations, setNumGenerations,
        alleleFreq, setAlleleFreq,
        runs, latestRun, isRunning, run, clearRuns,
    } = useSimulation()

    const generationsRan = latestRun ? latestRun.data.length - 1 : 0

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
                        tooltip="Starting proportion carrying this allele (p₀). At 0.5, the allele starts at equal footing. Rare alleles (near 0) are more likely to be lost by drift alone."
                        value={alleleFreq} format={v => v.toFixed(2)}
                        min={0.01} max={0.99} step={0.01}
                        onChange={e => setAlleleFreq(Number(e.target.value))}
                    />
                    <div className="run-btn-row">
                        <button className="run-btn" onClick={run} disabled={isRunning}>
                            {isRunning ? 'Running…' : 'Run Simulation'}
                        </button>
                        {runs.length > 0 && (
                            <button className="clear-btn" onClick={clearRuns} disabled={isRunning}
                                title="Clear all runs" aria-label="Clear all runs">✕</button>
                        )}
                    </div>
                </div>

                <StatsPanel populationSize={populationSize} alleleFreq={alleleFreq} />
            </aside>

            <main className="panel-right">
                <div className="chart-header">
                    <div>
                        <div className="chart-title">Allele frequency over time</div>
                        <div className="chart-subtitle">
                            p(t) — tracking allele A through {numGenerations} generations of random sampling
                            {runs.length > 1 && ` · ${runs.length} runs overlaid`}
                        </div>
                    </div>
                    {latestRun && (
                        <div className={`outcome-badge ${latestRun.cls}`}>
                            {outcomeBadgeText(latestRun.lastFreq)}
                        </div>
                    )}
                </div>

                <div className="chart-area">
                    <ChartView runs={runs} latestRun={latestRun} />
                </div>

                {latestRun && (
                    <div className={`result-bar ${latestRun.cls}`}>
                        {outcomeLabel(latestRun.lastFreq, generationsRan)}
                    </div>
                )}
            </main>
        </div>
    )
}
