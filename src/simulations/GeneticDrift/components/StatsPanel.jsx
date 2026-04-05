import InfoTooltip from './InfoTooltip'

function Stat({ label, tooltip, value }) {
    return (
        <div className="stat">
            <div className="stat-label">
                {label}
                <InfoTooltip content={tooltip} />
            </div>
            <div className="stat-value">{value}</div>
        </div>
    )
}

export default function StatsPanel({ populationSize, alleleFreq }) {
    const Ne = 2 * populationSize
    const variance = (alleleFreq * (1 - alleleFreq) / Ne).toFixed(5)

    return (
        <div className="stats-panel">
            <div className="stats-title">
                Parameters
                <InfoTooltip content="Statistical properties of the current setup, before running." />
            </div>
            <div className="stats-grid">
                <Stat label="Effective alleles"
                    tooltip="2N — the total allele copies in the diploid population. Drift acts on this pool."
                    value={Ne.toLocaleString()} />
                <Stat label="Expected variance"
                    tooltip="p(1−p) / 2N — expected frequency variation per generation. Larger = faster drift."
                    value={variance} />
                <Stat label="Fixation prob."
                    tooltip="Under pure drift, an allele's probability of fixing equals its starting frequency p₀. A rare allele at 0.05 has only a 5% chance of fixing."
                    value={`${(alleleFreq * 100).toFixed(0)}%`} />
                <Stat label="Expected fix. time"
                    tooltip="On average, an allele that does fix takes ~4N generations. Large populations preserve diversity much longer."
                    value={`~${(4 * populationSize).toLocaleString()} gen`} />
            </div>
        </div>
    )
}
