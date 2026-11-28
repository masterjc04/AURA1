import React, { useEffect, useRef, useState } from 'react'

// Bottom sheet that slides up, and slides back down when closed. Drag it down to close.
export default function Sheet({ open, onClose, children, className = '' }) {
    const [mounted, setMounted] = useState(open)
    const [closing, setClosing] = useState(false)
    const [drag, setDrag] = useState(0)
    const startY = useRef(null)

    useEffect(() => {
        if (open) { setMounted(true); setClosing(false); setDrag(0) }
        else if (mounted) {
            setClosing(true)
            const t = setTimeout(() => { setMounted(false); setClosing(false); setDrag(0) }, 220)
            return () => clearTimeout(t)
        }
    // eslint-disable-next-line
    }, [open])

    useEffect(() => {
        if (!open) return
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [open, onClose])

    if (!mounted) return null

    const onTouchStart = (e) => { startY.current = e.touches[0].clientY }
    const onTouchMove = (e) => {
        if (startY.current == null) return
        setDrag(Math.max(0, e.touches[0].clientY - startY.current))
    }
    const onTouchEnd = () => {
        if (drag > 90) onClose(); else setDrag(0)
        startY.current = null
    }

    return (
        <div className={`sheetBackdrop ${closing ? 'closing' : ''}`} onClick={onClose}>
            <div
                className={`sheet ${className} ${closing ? 'closing' : ''} ${drag ? 'dragging' : ''}`}
                style={drag ? { transform: `translate3d(0, ${drag}px, 0)` } : undefined}
                onClick={(e) => e.stopPropagation()}
                onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
            >
                <div className="sheetHandle" />
                {children}
            </div>
        </div>
    )
}
