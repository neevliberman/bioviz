export const MIN_POPULATION = 2
export const MAX_POPULATION = 1000
export const MIN_GENERATIONS = 1
export const MAX_GENERATIONS = 1000

const NORMAL_APPROX_THRESHOLD = 30
const MAX_CHART_POINTS = 1000

function randomNormal() {
    const u1 = Math.random(), u2 = Math.random()
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

/**
 * Simulates genetic drift using the Wright-Fisher model.
 * Each generation, every allele slot independently samples from the current
 * frequency — pure binomial sampling producing the Wright-Fisher random walk.
 */
export function runDrift(populationSize, numGenerations, alleleFreq) {
    let freq = alleleFreq
    const totalAlleles = 2 * populationSize
    const useApprox = populationSize >= NORMAL_APPROX_THRESHOLD
    const stride = Math.max(1, Math.floor(numGenerations / MAX_CHART_POINTS))
    const results = [{ gen: 0, freq }]

    for (let gen = 1; gen <= numGenerations; gen++) {
        let count
        if (useApprox) {
            const mean = totalAlleles * freq
            const std = Math.sqrt(totalAlleles * freq * (1 - freq))
            count = Math.max(0, Math.min(totalAlleles, Math.round(mean + std * randomNormal())))
        } else {
            count = 0
            for (let i = 0; i < totalAlleles; i++) if (Math.random() < freq) count++
        }
        freq = count / totalAlleles
        if (freq === 0 || freq === 1) {
            results.push({ gen, freq })
            if (gen < numGenerations) results.push({ gen: numGenerations, freq, padded: true })
            break
        }
        if (gen % stride === 0) results.push({ gen, freq })
    }
    return results
}

export function niceXTicks(maxGen, targetCount = 5) {
    if (maxGen === 0) return [0]
    const rough = maxGen / targetCount
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
    const interval = [1, 2, 5, 10].map(s => s * magnitude).find(s => s >= rough) ?? (10 * magnitude)
    const ticks = []
    for (let t = 0; t <= maxGen; t += interval) ticks.push(Math.round(t))
    const last = ticks[ticks.length - 1]
    if (last !== maxGen) {
        if ((maxGen - last) > interval * 0.3) ticks.push(maxGen)
        else ticks[ticks.length - 1] = maxGen
    }
    return ticks
}

export function outcomeColor(lastFreq) {
    if (lastFreq === 1) return '#2E6644'
    if (lastFreq === 0) return '#7A2828'
    return '#354024'
}

export function outcomeClass(lastFreq) {
    if (lastFreq === 0) return 'result-lost'
    if (lastFreq === 1) return 'result-fixed'
    return 'result-segregating'
}
