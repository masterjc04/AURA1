import React, { useEffect } from 'react'

// Bottom sheet that slides up over the app
export default function Sheet({ open, onClose, children, className = '' }) {
    useEffect(() => {
        if (!open) return
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [open, onClose])
    if (!open) return null
    return (
        <div className="sheetBackdrop" onClick={onClose}>
            <div className={`sheet ${className}`} onClick={(e) => e.stopPropagation()}>
                {children}
            </div>
        </div>
    )
}
