import { ArrowLeft, Cookie, ExternalLink, Mail, MessageCircle, ShieldCheck } from 'lucide-react'
import { BRAND_LOGO } from './brandLogo'

const BUSINESS = {
  name: 'Legacy Fashion by Jenifer',
  email: 'hello@legacyfashion.in',
  whatsappDisplay: '+91 80150 19220',
  whatsappNumber: '918015019220',
  website: 'https://www.legacyfashion.online',
}

const UPDATED = '7 November 2026'

function LegalLayout({ title, summary, children }) {
  return (
    <div className="legal-page">
      <header className="legal-header">
        <a href="/" className="legal-brand" aria-label="Return to Legacy Fashion home">
          <img src={BRAND_LOGO} alt="" />
          <span>Legacy Fashion</span>
        </a>
        <a href="/" className="legal-back"><ArrowLeft /> Back to shop</a>
      </header>
      <main className="legal-shell">
        <div className="legal-intro">
          <p>Legal & customer information</p>
          <h1>{title}</h1>
          <span>{summary}</span>
          <small>Last updated: {UPDATED}</small>
        </div>
        <article className="legal-content">{children}</article>
      </main>
      <footer className="legal-footer">
        <span>© {new Date().getFullYear()} {BUSINESS.name}</span>
        <nav aria-label="Legal links"><a href="/privacy-policy">Privacy</a><a href="/terms">Terms</a><a href="/cookie-policy">Cookies</a><a href="/accessibility">Accessibility</a></nav>
      </footer>
    </div>
  )
}

export function PrivacyPolicy() {
  return (
    <LegalLayout title="Privacy policy" summary="How we use, protect, retain, and let you control personal data.">
      <section><h2>1. Who is responsible</h2><p>{BUSINESS.name} operates {BUSINESS.website}. For privacy questions, consent withdrawal, access, correction, erasure, or grievance requests, email <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or message <a href={`https://wa.me/${BUSINESS.whatsappNumber}`}>{BUSINESS.whatsappDisplay}</a>.</p></section>
      <section><h2>2. Data we process</h2><ul><li><strong>Necessary local data:</strong> cart items, wishlist items, and cookie preference are stored in your browser.</li><li><strong>Optional analytics:</strong> only after consent, we record a random session identifier, page path, interaction type, product identifier, and time. We do not intentionally record names, phone numbers, email addresses, precise location, payment details, or message content in analytics.</li><li><strong>WhatsApp orders:</strong> when you choose “Order on WhatsApp”, WhatsApp receives the prepared product list and any information you send there. WhatsApp processes account and device information under its own policy.</li><li><strong>Admin accounts:</strong> authorised staff account and security data are processed through Supabase Auth.</li></ul></section>
      <section><h2>3. Why we process it</h2><p>Necessary browser data provides the cart and wishlist you request. Optional analytics helps us understand page use and checkout interest; it is processed only with your consent. WhatsApp information is used to answer enquiries, confirm stock, arrange delivery and payment, provide support, prevent fraud, and maintain records required by law.</p></section>
      <section><h2>4. Consent and choices</h2><p>Analytics is off until you opt in. You may continue with necessary storage only. You can change your choice at any time using “Cookie settings” in the footer. Withdrawing consent does not affect earlier lawful processing.</p></section>
      <section><h2>5. Sharing and international processing</h2><p>We use Supabase for catalog, authentication and consented analytics, Vercel for hosting, and WhatsApp when you choose to contact us. These providers may process data outside India subject to their safeguards and applicable government restrictions. We do not sell personal data.</p></section>
      <section><h2>6. Retention and security</h2><p>Optional analytics events are intended to be retained for no longer than 90 days. Order and support records are kept only as needed for fulfilment, disputes, accounting, fraud prevention, and legal obligations. We use access controls, row-level database security, limited collection, and rate limits, but no online service can promise absolute security.</p></section>
      <section><h2>7. Your rights</h2><p>Subject to applicable law, you may request a summary of your personal data, correction, completion, erasure, withdrawal of consent, and grievance redressal. We may need to verify your identity before acting. You may nominate another person to exercise rights where the law permits.</p></section>
      <section><h2>8. Children</h2><p>This store is not directed to children. A parent or lawful guardian should place an order for anyone under 18. We do not knowingly use tracking or targeted advertising directed at children.</p></section>
      <section><h2>9. Complaints</h2><p>Contact us first at <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>. We will acknowledge and work to resolve privacy grievances. You may also use remedies available under applicable Indian law.</p></section>
      <aside className="legal-note"><ShieldCheck /><p>This policy is written to reflect the Digital Personal Data Protection Act, 2023 and the phased Digital Personal Data Protection Rules, 2025. Business-specific legal review is still recommended.</p></aside>
    </LegalLayout>
  )
}

export function TermsPage() {
  return (
    <LegalLayout title="Terms and conditions" summary="The rules that apply when browsing, enquiring, or ordering from Legacy Fashion.">
      <section><h2>1. About these terms</h2><p>These terms apply to {BUSINESS.name} and this website. By using the site or asking to place an order, you agree to them. If you do not agree, please do not use the service.</p></section>
      <section><h2>2. Product information</h2><p>We aim to describe colour, material, dimensions, condition, availability and price accurately. Screen settings and photography can affect colour. Handcrafted products may have minor variations that are part of the making process. Claims such as silk certification, weave origin, or zari content apply only when specifically supported in the relevant product listing or documentation.</p></section>
      <section><h2>3. Ordering through WhatsApp</h2><p>Adding an item to the bag does not reserve it. “Order on WhatsApp” sends a prepared enquiry. An order becomes binding only after we confirm availability, final price, shipping charge, delivery estimate and payment instructions in our verified WhatsApp conversation. Do not send card PINs, OTPs, passwords, or other authentication secrets.</p></section>
      <section><h2>4. Price, payment and delivery</h2><p>Prices are shown in Indian rupees. Any tax or shipping charge will be disclosed before payment. Payment is arranged directly after order confirmation; this website does not collect card or bank credentials. Delivery dates are estimates and may be affected by address accuracy, carrier events, weather, or other events beyond reasonable control.</p></section>
      <section><h2>5. Cancellations, returns and refunds</h2><p>Change-of-mind returns are not offered unless we expressly agree in writing before purchase. This does not limit rights that cannot legally be excluded. Contact us promptly if an item is defective, damaged, spurious, materially different from its description, the wrong item, or delivered later than the confirmed schedule (other than force majeure). Keep packaging and provide clear photographs so we can assess the issue and arrange an appropriate remedy.</p></section>
      <section><h2>6. Customer responsibilities</h2><p>Provide accurate delivery and contact information, review the confirmed order, follow care instructions, and use lawful payment methods. You must not misuse the site, attempt unauthorised access, upload malicious content, scrape at disruptive volume, or impersonate another person.</p></section>
      <section><h2>7. Intellectual property</h2><p>Site text, branding, layout and imagery may be protected by copyright or other rights. You may browse and share product links for personal shopping, but may not copy or commercially reuse content without permission. Product contributors must upload only images they own or are licensed to use.</p></section>
      <section><h2>8. Liability</h2><p>Nothing excludes liability that cannot be excluded under law. To the extent permitted, we are not responsible for indirect loss, third-party service outages, or losses caused by information you supplied incorrectly. External services such as WhatsApp, Vercel and Supabase operate under their own terms.</p></section>
      <section><h2>9. Governing law and contact</h2><p>These terms are governed by the laws of India. Contact <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> or <a href={`https://wa.me/${BUSINESS.whatsappNumber}`}>{BUSINESS.whatsappDisplay}</a> with questions or complaints. Mandatory consumer rights and dispute forums remain available.</p></section>
    </LegalLayout>
  )
}

export function CookiePolicy() {
  return (
    <LegalLayout title="Cookie and storage policy" summary="A plain-language list of browser storage and optional analytics used by this site.">
      <section><h2>What we use</h2><p>We currently use browser local storage and session storage rather than advertising cookies. Necessary storage remembers your bag, wishlist and privacy choice. Supabase may use necessary authentication storage on the separate admin portal.</p></section>
      <section><h2>Optional analytics</h2><p>With your consent, a random session identifier is stored for the current browser tab and first-party interaction events are sent to our Supabase database. The events do not intentionally include contact, payment, message, or precise location data. Analytics is not loaded for visitors who choose necessary storage only.</p></section>
      <section><h2>Third parties and embeds</h2><p>The storefront does not intentionally load advertising pixels, social-media embeds, review widgets, or behavioural advertising trackers. Product images may be served from Supabase Storage. WhatsApp is contacted only when you activate a WhatsApp link.</p></section>
      <section><h2>Your controls</h2><p>You can accept optional analytics, continue with necessary storage only, or reopen Cookie settings from the footer. You may also clear site data in your browser; doing so removes your cart, wishlist and stored preference.</p></section>
      <aside className="legal-note"><Cookie /><p>Necessary storage cannot be disabled through the banner because the cart, wishlist and privacy preference rely on it. You can still clear it using browser controls.</p></aside>
    </LegalLayout>
  )
}

export function AccessibilityPage() {
  return (
    <LegalLayout title="Accessibility statement" summary="Our commitment to a storefront that works with keyboards and assistive technology.">
      <section><h2>Our approach</h2><p>We aim to meet WCAG 2.2 Level AA where practical. The site uses semantic headings, labelled controls, visible focus indicators, descriptive product image text, keyboard-operable drawers and forms, reduced-motion support, and colour combinations designed for readable contrast.</p></section>
      <section><h2>Known limits</h2><p>Colour and detail in product photography may be difficult to convey fully in text. Some third-party experiences, particularly WhatsApp, are outside our direct control. Uploaded product alt text depends on the accuracy of authorised catalog staff.</p></section>
      <section><h2>Get assistance</h2><p>If you cannot access information or complete an enquiry, email <a href={`mailto:${BUSINESS.email}`}><Mail /> {BUSINESS.email}</a> or message <a href={`https://wa.me/${BUSINESS.whatsappNumber}`}><MessageCircle /> {BUSINESS.whatsappDisplay}</a>. Tell us the page, device and issue; we will provide the information in an accessible format where reasonably possible.</p></section>
      <section><h2>External guidance</h2><p>Our work is informed by the <a href="https://www.w3.org/WAI/WCAG22/quickref/" target="_blank" rel="noreferrer">WCAG 2.2 quick reference <ExternalLink /></a>.</p></section>
    </LegalLayout>
  )
}

