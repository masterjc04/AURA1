import React, {useEffect, useState} from 'react';
import Icon from '../icons'

// "Install AURA" button – only shown when the browser says AURA can be installed
export function useInstallPrompt() {
    const [canInstall, setCanInstall] = useState(!!window.auraInstallPrompt)
    useEffect(() => {
        const update = () => setCanInstall(!!window.auraInstallPrompt)
        window.addEventListener('aura-installable', update)
        return () => window.removeEventListener('aura-installable', update)
    }, [])
    const install = async () => {
        const prompt = window.auraInstallPrompt
        if (!prompt) return
        prompt.prompt()
        try { await prompt.userChoice } catch (e) {}
        window.auraInstallPrompt = null
        setCanInstall(false)
    }
    return [canInstall, install]
}

function InstallCTA() {
    const [canInstall, install] = useInstallPrompt()
    if (!canInstall) return null
    return (
        <div className='cta-wrapper'>
            <button className='nav-link no-outline installButton' onClick={install}>
                <div className="nav-icon install-icon">
                    <Icon name='Install' viewBox='0 0 20 20' width='20px' height='20px'/>
                </div>
                <span>Install AURA</span>
            </button>
        </div>
    );
}

export default InstallCTA;
