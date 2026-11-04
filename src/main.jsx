import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Admin from './Admin.jsx'
import './styles.css'

function Router() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname)

  useEffect(() => {
    // If user returned from an email auth link (has tokens/code in URL)
    // and was logging into Admin, redirect them to /admin so the admin portal handles the session
    const hasAuthToken = window.location.hash.includes('access_token') || window.location.search.includes('code=')
    const isAdminAuth = localStorage.getItem('admin_auth_in_progress') === 'true'

    if (hasAuthToken && isAdminAuth && !window.location.pathname.startsWith('/admin')) {
      const target = '/admin' + window.location.search + window.location.hash
      window.history.replaceState(null, '', target)
      setCurrentPath('/admin')
      return
    }

    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname)
    }

    window.addEventListener('popstate', handleLocationChange)
    return () => window.removeEventListener('popstate', handleLocationChange)
  }, [])

  // If URL is /admin or starts with /admin/
  if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
    return <Admin />
  }

  // Default storefront
  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router />
  </StrictMode>,
)
