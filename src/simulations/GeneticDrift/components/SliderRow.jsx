import { useState } from 'react'
import InfoTooltip from './InfoTooltip'

export default function SliderRow({ label, tooltip, value, min, max, step = 1, onChange, format }) {
    const [editing, setEditing] = useState(false)
    const [draft, setDraft] = useState('')
    const display = format ? format(value) : String(value)

    const commit = () => {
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
                    <input className="slider-value-input" type="number"
                        min={min} max={max} step={step} value={draft}
                        onChange={e => setDraft(e.target.value)}
                        onBlur={commit}
                        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false) }}
                        autoFocus
                    />
                ) : (
                    <span className="slider-value editable" title="Click to type a value"
                        onClick={() => { setDraft(display); setEditing(true) }}>
                        {display}
                    </span>
                )}
            </div>
            <input type="range" className="slider-input"
                min={min} max={max} step={step} value={value} onChange={onChange} />
            <div className="slider-range-labels">
                <span>{step < 1 ? Number(min).toFixed(2) : min}</span>
                <span>{step < 1 ? Number(max).toFixed(2) : max}</span>
            </div>
        </div>
    )
}
