import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import App from './App.jsx'
import AuthProvider from './components/AuthProvider.jsx'
import './index.css'

const app = <AuthProvider><App /></AuthProvider>

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {import.meta.env.PROD ? <HashRouter>{app}</HashRouter> : <BrowserRouter>{app}</BrowserRouter>}
  </StrictMode>,
)
