import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './portal.css'
import './calm.css'
import './editorial.css'
import './kids-playful.css'
import './play-studio.css'
import './refinements.css'
import './journey.css'
import { initializePlatform } from './services/platform'

initializePlatform()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
