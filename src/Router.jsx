import { useEffect, useState } from 'react'
import App from './App.jsx'
import Admin from './Admin.jsx'
import { AccessibilityPage, CookiePolicy, PrivacyPolicy, TermsPage } from './Legal.jsx'

function resolveInitialPath() {
  const hasAuthToken = window.location.hash.includes('access_token') || window.location.search.includes('code=')
  const isAdminAuth = localStorage.getItem('admin_auth_in_progress') === 'true'
  if (hasAuthToken && isAdminAuth && !window.location.pathname.startsWith('/admin')) {
    const target = `/admin${window.location.search}${window.location.hash}`
    window.history.replaceState(null, '', target)
    return '/admin'
  }
  return window.location.pathname
}

export default function Router() {
  const [currentPath, setCurrentPath] = useState(resolveInitialPath)

  useEffect(() => {
    const handleLocationChange = () => setCurrentPath(window.location.pathname)
    window.addEventListener('popstate', handleLocationChange)
    return () => window.removeEventListener('popstate', handleLocationChange)
  }, [])

  if (currentPath === '/admin' || currentPath.startsWith('/admin/')) return <Admin />

  const legalRoutes = {
    '/privacy-policy': PrivacyPolicy,
    '/terms': TermsPage,
    '/cookie-policy': CookiePolicy,
    '/accessibility': AccessibilityPage,
  }
  const LegalPage = legalRoutes[currentPath.replace(/\/$/, '')]
  return LegalPage ? <LegalPage /> : <App />
}

