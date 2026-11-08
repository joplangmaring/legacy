import { supabase } from './supabase'

const CONSENT_KEY = 'legacy-cookie-consent-v1'
const SESSION_KEY = 'legacy-analytics-session-v1'

export function getConsent() {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null')
  } catch {
    return null
  }
}

export function setConsent(analytics) {
  const consent = {
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  }
  localStorage.setItem(CONSENT_KEY, JSON.stringify(consent))
  window.dispatchEvent(new CustomEvent('legacy-consent-change', { detail: consent }))
  return consent
}

export function clearConsent() {
  localStorage.removeItem(CONSENT_KEY)
  window.dispatchEvent(new CustomEvent('legacy-consent-change', { detail: null }))
}

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(SESSION_KEY, id)
  }
  return id
}

export async function trackEvent(eventName, { productId = null, metadata = {} } = {}) {
  if (!supabase || !getConsent()?.analytics) return false

  const safeMetadata = Object.fromEntries(
    Object.entries(metadata)
      .filter(([, value]) => ['string', 'number', 'boolean'].includes(typeof value))
      .slice(0, 8),
  )

  const { data, error } = await supabase.rpc('record_analytics_event', {
    p_event_name: eventName,
    p_session_id: getSessionId(),
    p_path: window.location.pathname,
    p_product_id: productId == null ? null : String(productId),
    p_metadata: safeMetadata,
  })

  if (error) return false
  return data === true
}

