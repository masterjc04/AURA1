import React from 'react'
import PromptButton from '../featured-components/PromptButton'
export default function CTAbanner() {
    return (
        <div className='CTA-banner'>
            <div className="cta-content">
                <h2 style={{
                    fontSize: '12px',
                    fontWeight: '400',
                    lineHeight: '16px',
                    letterSpacing: '.1em',
                    textTransform: 'uppercase',
                    marginBottom: '4px'
                }}>AURA</h2>
                <h3 style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    lineHeight: '24px',
                    letterSpacing: 'normal',
                    textTransform: 'none'
                }}>Log in with your Spotify account to play your music.</h3>
            </div>
            <PromptButton to={`${process.env.REACT_APP_BACK_URI}/login`} name='Log in' styleName='CTA'/>
        </div>
    )
}
