import React, { useState } from 'react'
import CreateSheet from './CreateSheet'

// 4th tab in the phone tab bar
export default function CreateTab() {
    const [open, setOpen] = useState(false)
    return (
        <li className="NavItem mobileOnly">
            <button className="nav-link no-outline createTab" onClick={() => setOpen(true)}>
                <div className="nav-icon createTabIcon">
                    <svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
                </div>
                <span>Create</span>
            </button>
            <CreateSheet open={open} onClose={() => setOpen(false)} />
        </li>
    )
}
