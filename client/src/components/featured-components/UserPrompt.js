import React from 'react'
import PromptButton from './PromptButton'

export default function UserPrompt() {
    return (
        <div className='UserPrompt'>
            <span className='mediaNone'><PromptButton to='https://www.spotify.com/signup' name='Sign Up' styleName='dark'/></span>
            <PromptButton to={`${process.env.REACT_APP_BACK_URI}/login`} name='Log In' styleName='light'/>
        </div>
    )
}
