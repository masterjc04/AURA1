import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import './index.css'
import {BrowserRouter as Router} from 'react-router-dom'


ReactDOM.render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>,
  document.getElementById('root')
);

// Fade pictures in once they have loaded
document.addEventListener('load', (e) => {
  if (e.target && e.target.tagName === 'IMG') e.target.classList.add('loaded')
}, true)

// Let the browser install AURA as an app
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
window.addEventListener('beforeinstallprompt', (event) => {
  window.auraInstallPrompt = event
  window.dispatchEvent(new Event('aura-installable'))
})
window.addEventListener('appinstalled', () => {
  window.auraInstallPrompt = null
  window.dispatchEvent(new Event('aura-installable'))
})


