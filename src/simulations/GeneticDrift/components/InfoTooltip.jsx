import { useState, useRef } from 'react'

const POPUP_WIDTH = 220
const POPUP_MARGIN = 8

export default function InfoTooltip({ content }) {
    const [pos, setPos] = useState(null)
    const btnRef = useRef(null)

    const show = () => {
        const rect = btnRef.current.getBoundingClientRect()
        const fitsRight = (window.innerWidth - rect.right) >= POPUP_WIDTH + POPUP_MARGIN
        const fitsBelow = (window.innerHeight - rect.bottom) >= 120
        setPos({
            left: fitsRight ? rect.right + POPUP_MARGIN : rect.left - POPUP_WIDTH - POPUP_MARGIN,
            top: fitsBelow ? rect.top : rect.bottom - 120,
        })
    }

    return (
        <span className="info-wrap">
            <button ref={btnRef} className="info-btn"
                onMouseEnter={show} onMouseLeave={() => setPos(null)}
                onFocus={show} onBlur={() => setPos(null)}
                aria-label="More information">?</button>
            {pos && (
                <span className="info-popup" style={{ left: pos.left, top: pos.top }}>
                    {content}
                </span>
            )}
        </span>
    )
}
