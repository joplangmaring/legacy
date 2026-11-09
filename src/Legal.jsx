import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Cookie, Instagram } from 'lucide-react'
import { BRAND_LOGO } from './brandLogo'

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

function CookieConsent() {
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

function CookieSettingsButton() {
  return (
    <button type="button" className="footer-cookie-btn" onClick={() => clearConsent()}>
      Cookie preferences
    </button>
  )
}

const BUSINESS = {
  name: 'Legacy Fashion by Jenifer',
  email: 'hello@legacyfashion.in',
  whatsappDisplay: '+91 80150 19220',
  whatsappNumber: '918015019220',
  website: 'https://www.legacyfashion.online',
}

const UPDATED = '7 November 2026'

function BrandMark({ showTagline = true, subtitle = 'by Jenifer' }) {
  return (
    <span className="brand-mark">
      <img src={BRAND_LOGO} alt="Legacy Fashion by Jenifer" className="brand-logo-img" />
      <span className="brand-copy">
        <strong className="brand-name">Legacy Fashion</strong>
        {showTagline && <span className="brand-sub">{subtitle}</span>}
      </span>
    </span>
  )
}

function LegalLayout({ eyebrow = 'Client Services', title, italicTitle, summary, children }) {
  const currentPath = typeof window !== 'undefined' ? window.location.pathname.replace(/\/$/, '') : ''

  return (
    <div className="site-shell legal-page">
      <div className="announcement">
        <span>COMPLIMENTARY SHIPPING ACROSS INDIA ON ORDERS ABOVE ₹5,000</span>
      </div>

      <header className="site-header">
        <div className="header-main-row">
          <div className="header-left">
            <a href="/" className="legal-back-link">
              <ArrowLeft size={15} />
              <span>Storefront</span>
            </a>
          </div>

          <div className="header-center">
            <a className="wordmark" href="/" aria-label="Legacy Fashion home">
              <BrandMark />
            </a>
          </div>

          <div className="header-right" />
        </div>

        <nav className="header-subnav" aria-label="Information pages">
          <div className="subnav-container">
            <a href="/" className="subnav-link">
              HOME
            </a>
            <a
              href="/accessibility"
              className={`subnav-link ${currentPath === '/accessibility' ? 'active' : ''}`}
            >
              ACCESSIBILITY
            </a>
            <a
              href="/privacy-policy"
              className={`subnav-link ${currentPath === '/privacy-policy' ? 'active' : ''}`}
            >
              PRIVACY POLICY
            </a>
            <a
              href="/terms"
              className={`subnav-link ${currentPath === '/terms' ? 'active' : ''}`}
            >
              TERMS &amp; CONDITIONS
            </a>
            <a
              href="/cookie-policy"
              className={`subnav-link ${currentPath === '/cookie-policy' ? 'active' : ''}`}
            >
              COOKIE POLICY
            </a>
          </div>
        </nav>
      </header>

      <main className="legal-shell">
        <header className="legal-editorial-head">
          <div className="legal-editorial-title-col">
            <p className="legal-eyebrow">{eyebrow}</p>
            <h1>
              {title} {italicTitle && <em>{italicTitle}</em>}
            </h1>
          </div>
          <div className="legal-editorial-lede-col">
            <p>{summary}</p>
            <small>Last revised · {UPDATED}</small>
          </div>
        </header>

        <article className="legal-editorial-body">{children}</article>
      </main>

      <footer>
        <div className="footer-container">
          <div className="footer-brand">
            <BrandMark />
            <p>Sarees that outlive the moment.</p>
          </div>
          <div>
            <h4>Shop</h4>
            <a href="/#collection">New arrivals</a>
            <a href="/#collection">All sarees</a>
            <a href="/#collection">Festive edit</a>
          </div>
          <div>
            <h4>Care &amp; Info</h4>
            <a href="/#story">Our story</a>
            <a href={`https://wa.me/${BUSINESS.whatsappNumber}`} target="_blank" rel="noreferrer">WhatsApp Support</a>
            <a href="/privacy-policy">Privacy policy</a>
            <a href="/terms">Terms &amp; conditions</a>
            <a href="/cookie-policy">Cookie policy</a>
            <a href="/accessibility">Accessibility</a>
            <CookieSettingsButton />
          </div>
          <div className="social">
            <h4>Follow the drape</h4>
            <a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram /> Instagram</a>
            <p className="footer-whatsapp-note">Support: {BUSINESS.whatsappDisplay}</p>
          </div>
        </div>
        <p className="copyright">© {new Date().getFullYear()} {BUSINESS.name}. Product and consumer rights are governed by applicable law.</p>
      </footer>

      <CookieConsent />
    </div>
  )
}

export function PrivacyPolicy() {
  return (
    <LegalLayout
      eyebrow="Privacy & Data Protection"
      title="Privacy"
      italicTitle="policy."
      summary="How we use, protect, retain, and let you control your personal information when browsing or ordering."
    >
      <section className="legal-row">
        <span className="legal-num">01</span>
        <h2>Who is responsible</h2>
        <div className="legal-prose">
          <p>{BUSINESS.name} operates {BUSINESS.website}. For privacy questions, consent withdrawal, access, correction, erasure, or grievance requests, email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or message <a href={`https://wa.me/${BUSINESS.whatsappNumber}`}>{BUSINESS.whatsappDisplay}</a>.</p>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">02</span>
        <h2>Data we process</h2>
        <div className="legal-prose">
          <ul>
            <li><strong>Essential browser storage:</strong> shopping bag items, saved wishlist pieces, and your privacy preference are stored locally in your browser.</li>
            <li><strong>Optional analytics:</strong> only with your permission, we record an anonymous session identifier, page path, and product interaction events. No names, phone numbers, emails, or payment details are collected.</li>
            <li><strong>WhatsApp enquiries:</strong> when you enquire on WhatsApp, WhatsApp receives the prepared product message under its own privacy terms.</li>
          </ul>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">03</span>
        <h2>Why we process it</h2>
        <div className="legal-prose">
          <p>Necessary storage preserves your bag and wishlist across visits. Optional analytics helps us understand which collections resonate most. WhatsApp correspondence is used solely to answer styling enquiries, confirm availability, and arrange delivery.</p>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">04</span>
        <h2>Your rights &amp; choices</h2>
        <div className="legal-prose">
          <p>Analytics remains off unless you opt in, and you can reset your preference at any time via “Cookie preferences” in the footer. Subject to applicable Indian law (including the Digital Personal Data Protection Act, 2023), you may request access, correction, or erasure of personal data held by us.</p>
        </div>
      </section>
    </LegalLayout>
  )
}

export function TermsPage() {
  return (
    <LegalLayout
      eyebrow="Terms of Sale & Use"
      title="Terms &"
      italicTitle="conditions."
      summary="The terms governing browsing, styling enquiries, and purchases placed through Legacy Fashion by Jenifer."
    >
      <section className="legal-row">
        <span className="legal-num">01</span>
        <h2>Product representation</h2>
        <div className="legal-prose">
          <p>We take care to photograph and describe colour, fabric, border detail, and price accurately. Handwoven textiles naturally carry subtle variations in weave and zari tone that are intrinsic to artisanal craft rather than defects.</p>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">02</span>
        <h2>Ordering via WhatsApp</h2>
        <div className="legal-prose">
          <p>Adding a piece to your bag does not reserve stock. An order is confirmed once our team verifies availability, final pricing, delivery timeline, and payment details with you on our official WhatsApp number ({BUSINESS.whatsappDisplay}).</p>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">03</span>
        <h2>Pricing &amp; shipping</h2>
        <div className="legal-prose">
          <p>All prices are listed in Indian Rupees (INR). Complimentary shipping across India is offered on orders above ₹5,000. Any applicable shipping charges or taxes are shared clearly prior to payment.</p>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">04</span>
        <h2>Returns &amp; governing law</h2>
        <div className="legal-prose">
          <p>All confirmed sales are final; change-of-mind returns or exchanges are not offered. If a piece arrives damaged or materially different from its confirmed description, please contact us within 48 hours of delivery with photographs. These terms are governed by the laws of India.</p>
        </div>
      </section>
    </LegalLayout>
  )
}

export function CookiePolicy() {
  return (
    <LegalLayout
      eyebrow="Browser Storage"
      title="Cookie"
      italicTitle="policy."
      summary="A transparent overview of how browser local storage and optional first-party analytics work on our storefront."
    >
      <section className="legal-row">
        <span className="legal-num">01</span>
        <h2>Essential storage</h2>
        <div className="legal-prose">
          <p>Instead of third-party advertising cookies, we use standard browser local storage (`localStorage`) to remember the pieces in your shopping bag, your saved wishlist, and your privacy preference.</p>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">02</span>
        <h2>Optional analytics</h2>
        <div className="legal-prose">
          <p>Only when you select “Accept All” do we store a temporary session identifier for the current tab to understand catalog views. We never load third-party ad pixels, retargeting scripts, or cross-site trackers.</p>
        </div>
      </section>
      <section className="legal-row">
        <span className="legal-num">03</span>
        <h2>Managing preferences</h2>
        <div className="legal-prose">
          <p>You can switch between “Essential Only” and “Accept All” at any time by selecting “Cookie preferences” in the site footer or clearing site data in your browser settings.</p>
        </div>
      </section>
    </LegalLayout>
  )
}

export function AccessibilityPage() {
  return (
    <LegalLayout
      eyebrow="Inclusive Craft"
      title="Accessibility"
      italicTitle="statement."
      summary="Legacy Fashion by Jenifer is designed to be calm, legible, and navigable with keyboards, screen readers, and assistive technology."
    >
      <section className="legal-row">
        <span className="legal-num">01</span>
        <h2>Our standard</h2>
        <div className="legal-prose">
          <p>
            We design and maintain our storefront in alignment with the{' '}
            <a href="https://www.w3.org/WAI/WCAG22/quickref/" target="_blank" rel="noreferrer">
              Web Content Accessibility Guidelines (WCAG) 2.2 Level AA <ArrowUpRight size={13} />
            </a>
            . Every page uses semantic landmarks, clear typographic hierarchy, high-contrast ink-on-ivory palettes, and full keyboard operability across drawers, search, and bag controls.
          </p>
        </div>
      </section>

      <section className="legal-row">
        <span className="legal-num">02</span>
        <h2>Keyboard &amp; screen readers</h2>
        <div className="legal-prose">
          <p>
            All interactive controls—including collection navigation, search drawers, wishlist actions, and WhatsApp enquiry links—carry explicit accessible labels and visible focus indicators. Non-essential motion automatically pauses when your device has reduced-motion enabled.
          </p>
        </div>
      </section>

      <section className="legal-row">
        <span className="legal-num">03</span>
        <h2>Textile &amp; colour nuances</h2>
        <div className="legal-prose">
          <p>
            Because handwoven silk, cotton, and antique zari shift subtly depending on lighting, photography alone cannot always convey weight, drape, or texture in text. Whenever you would like a detailed spoken or written description of a piece, our styling team will gladly provide one.
          </p>
        </div>
      </section>

      <section className="legal-row">
        <span className="legal-num">04</span>
        <h2>Personal assistance</h2>
        <div className="legal-prose">
          <p>
            If you encounter any difficulty browsing or placing an order, please reach out to us directly on WhatsApp or by email. Share the piece or page you are looking at, and we will assist you via voice note, phone call, or text.
          </p>
          <div className="legal-direct-links">
            <a
              href={`https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent('Hello Legacy Fashion! I would like assistance browsing your collection.')}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp {BUSINESS.whatsappDisplay} <ArrowUpRight size={14} />
            </a>
            <a href={`mailto:${BUSINESS.email}?subject=Accessibility%20Enquiry`}>
              {BUSINESS.email} <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </LegalLayout>
  )
}

