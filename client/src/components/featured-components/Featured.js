import React, { useState, useEffect, useRef } from 'react';
import {Route, useLocation} from 'react-router-dom'
import useIsMobile from '../../utilities/hooks/useIsMobile'

import Headerbar from './Headerbar'
import PageContent from './PageContent'

import HistoryNav from './HistoryNav'
import UserPrompt from './UserPrompt'
import SearchBar from './SearchBar'
import UserInfo from './UserInfo'
import CollectionNav from './CollectionNav'
import MobileAvatar from '../mobile/MobileAvatar'
import MobileBack from '../mobile/MobileBack'


function Featured (props){
    const loggedIn = props.loggedIn
    const [query, setQuery] = useState('')

    const resetQuery = ()=>{
        setQuery('')
    }
    const isMobile = useIsMobile()
    const {pathname} = useLocation()
    const scrollRef = useRef(null)
    useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 }, [pathname])
    const phoneOwnHeader = isMobile && (pathname === '/' || pathname.startsWith('/search') || pathname.startsWith('/collection'))

    return (
        <div className='featured' ref={scrollRef}>
            {!phoneOwnHeader && <Headerbar>
                <HistoryNav />
                {isMobile && <MobileBack />}

                <Route exact path='/search'>
                    <SearchBar query={query} setQuery={setQuery} resetQuery={resetQuery}/>
                </Route>

                <Route path='/collection'>
                    <CollectionNav/>
                </Route>

                {isMobile ? <MobileAvatar /> : loggedIn? <UserInfo />:<UserPrompt />}

            </Headerbar>}

            <PageContent query={query} setQuery={setQuery} {...props}/>
        </div>
    );
}

export default Featured;

