import React, {useContext} from 'react'
import {Switch, Route, Redirect, useLocation} from 'react-router-dom'

import HomePage from '../pages-components/HomePage'
import SearchPage from '../pages-components/SearchPage'
import GenrePage from '../pages-components/GenrePage'
import PlayListPage from '../pages-components/PlayListPage'
import AlbumPage from '../pages-components/AlbumPage'
import UserPage from '../pages-components/UserPage'
import ArtistPage from '../pages-components/ArtistPage'
import CollectionPage from '../pages-components/CollectionPage'
import LikePage from '../pages-components/LikePage'
import StatsPage from '../pages-components/StatsPage'

import ReactToolTip from 'react-tooltip'
import generateContent from '../../utilities/TipContent'
import {LoginContext} from '../../utilities/context'
import useIsMobile from '../../utilities/hooks/useIsMobile'
import MobileHome from '../mobile/MobileHome'
import MobileSearch from '../mobile/MobileSearch'
import MobileLibrary from '../mobile/MobileLibrary'

export default function PageContent({query, setQuery, playlists, refreshPlaylist, message, status}) {
    const loggedIn = useContext(LoginContext)
    const isMobile = useIsMobile()
    const location = useLocation()
    // Re-run the enter animation only when the section changes (not on every search keystroke)
    const pageKey = location.pathname.split('/').slice(0, 3).join('/')

    return (
        <>
        <div className="pageEnter" key={pageKey}>
        <Switch location={location}>
            <Route exact path='/'>
                {isMobile ? <MobileHome /> : <HomePage />}
            </Route>
            <Route path={`/search`}>
                {isMobile ? <MobileSearch query={query} setQuery={setQuery}/> : <SearchPage query={query}/>}
            </Route>
            <Route path='/genre'>
                <GenrePage />
            </Route>
            <Route path='/playlist'>
                <PlayListPage playlists={playlists} refreshPlaylist={refreshPlaylist} />
            </Route>
            <Route path='/album' >
                <AlbumPage />
            </Route>
            <Route path='/user' >
                <UserPage />
            </Route>
            <Route path='/artist' >
                <ArtistPage />
            </Route>
            <Route path='/collection'>
                {!loggedIn ? <Redirect to='/'/> : isMobile ? <MobileLibrary playlists={playlists}/> : <>
                    <Redirect to='/collection/playlist'/>
                    <CollectionPage playlists={playlists}/>
                </>}
            </Route>
            <Route path='/stats'>
                {loggedIn ? <StatsPage /> : <Redirect to='/'/>}
            </Route>
            <Route path='/tracks'>
                {loggedIn ? <LikePage />:<Redirect to='/'/>}
            </Route>
        </Switch>
        </div>
        <div className={`status-bar-wrapper ${status? 'active':''}`}>
            <div className={`status-bar ${status? 'active':''}`}>{message}</div>
        </div>
        <ReactToolTip className='toolTip ttMain' id='tooltipMain' disable={loggedIn} place='bottom' effect='solid'  backgroundColor= '#2e77d0' globalEventOff='click' getContent={dataTip => generateContent(dataTip)} clickable={true}/>
        </>
    )
}
