import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// 1. BrowserRouter ko yahan import karein
import { BrowserRouter } from 'react-router-dom' 

import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* 2. <BrowserRouter> ko <App /> ke aage-piche wrap kar dein */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)