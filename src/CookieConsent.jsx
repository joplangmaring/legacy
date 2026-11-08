import { Cookie, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { clearConsent, getConsent, setConsent } from './lib/analytics'

export function CookieConsent() {
  const [choice, setChoice] = useState(() => getConsent())

  useEffect(() => {
    const onChange = (event) => setChoice(event.detail)
    window.addEventListener('legacy-consent-change', onChange)
    return () => window.removeEventListener('legacy-consent-change', onChange)
  }, [])

  if (choice) return null

  return (
    <section className="consent-banner" role="dialog" aria-modal="false" aria-labelledby="consent-title" aria-describedby="consent-copy">
      <Cookie aria-hidden="true" />
      <div>
        <h2 id="consent-title">Your privacy choices</h2>
        <p id="consent-copy">We use necessary browser storage for your bag and wishlist. With your permission, privacy-friendly first-party analytics helps us improve the shop. No advertising trackers.</p>
        <a href="/cookie-policy">Read the cookie policy</a>
      </div>
      <div className="consent-actions">
        <button type="button" className="consent-secondary" onClick={() => setConsent(false)}>Necessary only</button>
        <button type="button" className="consent-primary" onClick={() => setConsent(true)}>Accept analytics</button>
      </div>
    </section>
  )
}

export function CookieSettingsButton() {
  return <button type="button" onClick={() => clearConsent()}><X aria-hidden="true" /> Cookie settings</button>
}

