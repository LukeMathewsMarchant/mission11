import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'
import App from './App.tsx'

// Bootstrap CSS and JS bundle are loaded globally here so components can use:
// - Bootstrap styling classes
// - interactive behaviors (Offcanvas, etc.) that require JS
//
// BrowserRouter enables client-side routing for:
//   /      -> Books page
//   /cart  -> Cart page
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
