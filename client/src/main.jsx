import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom' // <--- KEEP THIS

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter> {/* <--- THIS IS THE ONLY ROUTER ALLOWED */}
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)