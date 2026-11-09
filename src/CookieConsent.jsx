import { useEffect, useState } from 'react'
import { Cookie } from 'lucide-react'

const CONSENT_KEY = 'legacy-cookie-consent-v1'

function getConsent() {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null')
  } catch {
    return null
  }
}

function setConsent(analytics) {
  const consent = {
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent))
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('legacy-consent-change', { detail: consent }))
  return consent
}

function clearConsent() {
  try {
    localStorage.removeItem(CONSENT_KEY)
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent('legacy-consent-change', { detail: null }))
}

export function CookieConsent() {
  const [choice, setChoice] = useState(() => getConsent())

  useEffect(() => {
    const onChange = (event) => setChoice(event.detail)
    window.addEventListener('legacy-consent-change', onChange)
    return () => window.removeEventListener('legacy-consent-change', onChange)
  }, [])

  if (choice) return null

  return (
    <section
      className="consent-banner"
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      aria-describedby="consent-copy"
    >
      <div className="consent-banner-inner">
        <div className="consent-left">
          <div className="consent-icon" aria-hidden="true">
            <Cookie size={36} strokeWidth={1.5} />
          </div>
          <div className="consent-copy-wrap">
            <h2 id="consent-title">Privacy Preferences</h2>
            <p id="consent-copy">
              We use essential browser storage for your shopping bag and wishlist, along with optional analytics to improve our storefront.{' '}
              <a href="/cookie-policy" className="consent-policy-link">
                Cookie Policy
              </a>
            </p>
          </div>
        </div>
        <div className="consent-actions">
          <button
            type="button"
            className="consent-secondary"
            onClick={() => setConsent(false)}
          >
            Essential Only
          </button>
          <button
            type="button"
            className="consent-primary"
            onClick={() => setConsent(true)}
          >
            Accept All
          </button>
        </div>
      </div>
    </section>
  )
}

export function CookieSettingsButton() {
  return (
    <button type="button" className="footer-cookie-btn" onClick={() => clearConsent()}>
      Cookie preferences
    </button>
  )
}

