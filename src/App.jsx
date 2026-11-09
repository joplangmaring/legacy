import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpDown,
  Check,
  ChevronRight,
  Cookie,
  Heart,
  Instagram,
  LoaderCircle,
  LockKeyhole,
  Menu,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import { BRAND_LOGO, BRAND_FAVICON } from './brandLogo'
import { uploadImageToPublicUrl, copySareeImageToClipboard, needsPublicUpload } from './lib/imageUpload'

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

const DEMO_PRODUCTS = [
  {
    id: 'demo-rani',
    name: 'Rani Heirloom Silk',
    slug: 'rani-heirloom-silk',
    price: 12490,
    category: 'Sarees',
    colour: 'Garnet',
    material: 'Pure mulberry silk',
    description: 'A jewel-toned drape finished with a restrained antique zari border.',
    image_url: '/hero-saree.png',
    featured: true,
    stock: 3,
  },
  {
    id: 'demo-noor',
    name: 'Noor Festive Lehanga',
    slug: 'noor-tissue-drape',
    price: 8790,
    category: 'Lehanga',
    colour: 'Antique gold',
    material: 'Silk tissue',
    description: 'Weightless shimmer with a quiet, contemporary fall.',
    image_url: '/hero-saree.png',
    featured: false,
    stock: 5,
  },
  {
    id: 'demo-neel',
    name: 'Neel Handwoven Kurti',
    slug: 'neel-handloom-silk',
    price: 9650,
    category: 'Kurti',
    colour: 'Midnight',
    material: 'Handwoven silk',
    description: 'A rich evening blue with delicate selvedge detailing.',
    image_url: '/hero-saree.png',
    featured: false,
    stock: 2,
  },
  {
    id: 'demo-mogra',
    name: 'Mogra Cotton Drape',
    slug: 'mogra-chanderi',
    price: 7490,
    category: 'Cotton Collections',
    colour: 'Ivory',
    material: 'Silk cotton',
    description: 'Airy ivory silk cotton, made luminous with fine gold motifs.',
    image_url: '/hero-saree.png',
    featured: false,
    stock: 4,
  },
]

const categories = ['All', 'Sarees', 'Kurti', 'Cotton Collections', 'Lehanga']
const LEGACY_CATEGORY_MAP = {
  Kanjivaram: 'Sarees',
  Handloom: 'Sarees',
  Chanderi: 'Cotton Collections',
  Tissue: 'Sarees',
}
function normalizeCategory(cat) {
  if (!cat) return 'Sarees'
  return LEGACY_CATEGORY_MAP[cat] || cat
}
const WHATSAPP_NUMBER = '918015019220'
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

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

function useLockBody(locked) {
  useEffect(() => {
    document.body.style.overflow = locked ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [locked])
}

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [priceFilter, setPriceFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('legacy-cart') || '[]'))
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('legacy-wishlist') || '[]'))
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [sharedSaree, setSharedSaree] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    const name = params.get('saree') || params.get('name')
    const img = params.get('img')
    if (name && img) {
      return {
        name,
        category: params.get('category') || 'Handcrafted Weave',
        colour: params.get('colour') || '',
        image_url: img,
      }
    }
    return null
  })

  useEffect(() => {
    async function upgradeDataImages(list) {
      if (!Array.isArray(list) || !list.some((item) => needsPublicUpload(item.image_url))) {
        return
      }
      let changed = false
      const upgraded = await Promise.all(
        list.map(async (item) => {
          if (needsPublicUpload(item.image_url)) {
            const pubUrl = await uploadImageToPublicUrl(item.image_url, item.name, supabase)
            if (pubUrl && !needsPublicUpload(pubUrl)) {
              changed = true
              return { ...item, image_url: pubUrl }
            }
          }
          return item
        })
      )
      if (changed) {
        setProducts(upgraded)
        localStorage.setItem('legacy-admin-products', JSON.stringify(upgraded))
      }
    }

    async function loadProducts() {
      const localSaved = localStorage.getItem('legacy-admin-products')
      let fallbackList = DEMO_PRODUCTS
      if (localSaved) {
        try {
          const parsed = JSON.parse(localSaved)
          if (Array.isArray(parsed)) fallbackList = parsed
        } catch {
          fallbackList = DEMO_PRODUCTS
        }
      }

      if (!isSupabaseConfigured) {
        const normalizedFallback = fallbackList.map((item) => ({
          ...item,
          category: normalizeCategory(item.category),
        }))
        setProducts(normalizedFallback)
        setLoading(false)
        upgradeDataImages(normalizedFallback)
        return
      }
      const { data, error } = await supabase
        .from('products')
        .select('id,name,slug,price,category,colour,material,description,image_url,featured,stock')
        .eq('is_active', true)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false })
      const rawItems = error || !data?.length ? fallbackList : data
      const finalItems = rawItems.map((item) => ({
        ...item,
        category: normalizeCategory(item.category),
      }))
      setProducts(finalItems)
      setLoading(false)
      upgradeDataImages(finalItems)
    }
    loadProducts()
  }, [])

  useEffect(() => {
    let link = document.querySelector("link[rel*='icon']")
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.type = 'image/png'
    link.href = BRAND_FAVICON

    const appleIcon = document.querySelector("link[rel='apple-touch-icon']")
    if (appleIcon) {
      appleIcon.href = BRAND_LOGO
    }
  }, [])

  // Dynamic SEO title & Product Catalog JSON-LD structured data
  useEffect(() => {
    document.title =
      category === 'All'
        ? 'Legacy Fashion by Jenifer | Sarees, Kurti, Cotton Collections & Lehanga Online India'
        : `${category} Online | Legacy Fashion by Jenifer`
  }, [category])

  useEffect(() => {
    if (!products.length) return
    let script = document.getElementById('dynamic-catalog-jsonld')
    if (!script) {
      script = document.createElement('script')
      script.id = 'dynamic-catalog-jsonld'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }

    const itemList = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Legacy Fashion by Jenifer Saree Catalog',
      itemListElement: products.map((p, idx) => {
        const img =
          p.image_url && p.image_url.startsWith('http')
            ? p.image_url
            : 'https://legacyfashion.online/hero-saree.png'
        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Product',
            name: p.name,
            image: img,
            description:
              p.description ||
              `${p.name} — authentic ${p.category} saree in ${p.colour} by Legacy Fashion by Jenifer.`,
            category: `${p.category} Saree`,
            color: p.colour,
            material: p.material || 'Pure Silk',
            brand: {
              '@type': 'Brand',
              name: 'Legacy Fashion by Jenifer',
            },
            offers: {
              '@type': 'Offer',
              url: 'https://legacyfashion.online/#collection',
              priceCurrency: 'INR',
              price: Number(p.price) || 9990,
              availability:
                Number(p.stock) > 0
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              seller: {
                '@type': 'Organization',
                name: 'Legacy Fashion by Jenifer',
              },
            },
          },
        }
      }),
    }

    script.textContent = JSON.stringify(itemList)
  }, [products])

  useEffect(() => localStorage.setItem('legacy-cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('legacy-wishlist', JSON.stringify(wishlist)), [wishlist])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])
  useLockBody(cartOpen || wishlistOpen || searchOpen || menuOpen)

  const visibleProducts = useMemo(() => {
    const hasExactCategoryMatches =
      category !== 'All' && products.some((p) => p.category === category)
    const filtered = products.filter((product) => {
      const matchesCategory =
        category === 'All' || !hasExactCategoryMatches || product.category === category
      const haystack = `${product.name} ${product.colour} ${product.material}`.toLowerCase()
      const matchesSearch = haystack.includes(query.toLowerCase())

      let matchesPrice = true
      if (priceFilter === 'under8k') matchesPrice = product.price < 8000
      else if (priceFilter === '8k-12k') matchesPrice = product.price >= 8000 && product.price <= 12000
      else if (priceFilter === 'above12k') matchesPrice = product.price > 12000

      return matchesCategory && matchesSearch && matchesPrice
    })

    return filtered.sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
    })
  }, [products, category, query, priceFilter, sortBy])

  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  function addToCart(product) {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id)
      if (found) return current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      return [...current, { ...product, quantity: 1 }]
    })
    setToast(`${product.name} added to your bag`)
  }

  function changeQuantity(id, delta) {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0))
  }

  function toggleWishlist(product) {
    setWishlist((current) => {
      const exists = current.some((item) => item.id === product.id)
      if (exists) {
        setToast(`${product.name} removed from wishlist`)
        return current.filter((item) => item.id !== product.id)
      } else {
        setToast(`❤️ ${product.name} saved to wishlist`)
        return [...current, product]
      }
    })
  }

  function moveWishlistToCart(product) {
    addToCart(product)
    setWishlist((current) => current.filter((item) => item.id !== product.id))
  }

  function handleSelectCategory(cat) {
    setCategory(cat)
    const el = document.getElementById('collection')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="site-shell">
      {/* 1. Complimentary Shipping Announcement Bar */}
      <div className="announcement">
        <span>COMPLIMENTARY SHIPPING ACROSS INDIA ON ORDERS ABOVE ₹5,000</span>
      </div>

      {/* 2. Main Header */}
      <header className="site-header">
        <div className="header-main-row">
          <div className="header-left">
            <button className="header-menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Menu size={18} />
              <span>MENU</span>
            </button>
          </div>

          <div className="header-center">
            <a className="wordmark" href="#top" aria-label="Legacy Fashion home">
              <BrandMark />
            </a>
          </div>

          <div className="header-right">
            <button className="header-icon-btn" aria-label="Search collection" onClick={() => setSearchOpen(true)}>
              <Search size={19} />
            </button>
            <button
              className="header-icon-btn"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Open wishlist with ${wishlist.length} saved items`}
            >
              <Heart size={19} fill={wishlist.length ? 'var(--wine)' : 'none'} color={wishlist.length ? 'var(--wine)' : 'currentColor'} />
              {wishlist.length > 0 && <span className="header-badge">{wishlist.length}</span>}
            </button>
            <button className="header-icon-btn cart-icon-btn" onClick={() => setCartOpen(true)} aria-label={`Open bag with ${count} items`}>
              <ShoppingBag size={19} />
              <span className="header-bag-badge">{count}</span>
            </button>
          </div>
        </div>

        {/* 3. Sub-Navbar with Categories */}
        <nav className="header-subnav" aria-label="Categories">
          <div className="subnav-container">
            <button
              type="button"
              className={`subnav-link ${category === 'All' ? 'active' : ''}`}
              onClick={() => handleSelectCategory('All')}
            >
              NEW ARRIVALS
            </button>
            <button
              type="button"
              className={`subnav-link ${category === 'Sarees' ? 'active' : ''}`}
              onClick={() => handleSelectCategory('Sarees')}
            >
              SAREES
            </button>
            <button
              type="button"
              className={`subnav-link ${category === 'Kurti' ? 'active' : ''}`}
              onClick={() => handleSelectCategory('Kurti')}
            >
              KURTI
            </button>
            <button
              type="button"
              className={`subnav-link ${category === 'Cotton Collections' ? 'active' : ''}`}
              onClick={() => handleSelectCategory('Cotton Collections')}
            >
              COTTON COLLECTIONS
            </button>
            <button
              type="button"
              className={`subnav-link ${category === 'Lehanga' ? 'active' : ''}`}
              onClick={() => handleSelectCategory('Lehanga')}
            >
              LEHANGA
            </button>
            <a href="#story" className="subnav-link">
              OUR LEGACY
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* 4. Panoramic Luxury Hero Section (Threads of Tradition) */}
        <section className="hero-panoramic">
          <div className="hero-panoramic-backdrop">
            <img
              src="/hero-saree.png"
              alt="Ivory and garnet silk saree arranged with antique brass decor against a deep teal backdrop"
              className="hero-panoramic-img"
            />
            <div className="hero-panoramic-overlay" />
          </div>

          <div className="hero-panoramic-content">
            <p className="hero-panoramic-eyebrow">THE FESTIVE EDIT · 2026</p>
            <h1 className="hero-panoramic-title">
              Threads of <em className="hero-tradition-highlight">tradition</em>
            </h1>
            <p className="hero-panoramic-lede">
              Handpicked heirloom sarees, woven for every celebration.
            </p>
            <div className="hero-panoramic-actions">
              <a className="hero-shop-collection-btn" href="#collection">
                <span>SHOP THE COLLECTION</span>
                <ArrowRight size={15} />
              </a>
            </div>
          </div>

          <div className="hero-carousel-dots" aria-hidden="true">
            <span className="dot-pill active" />
            <span className="dot-circle" />
            <span className="dot-circle" />
          </div>
        </section>

        <section className="manifesto" id="story">
          <div className="manifesto-container">
            <div className="manifesto-main-row">
              <div className="manifesto-heading-col">
                <p className="manifesto-tag">Not merely worn.</p>
                <h2>Collected. Remembered. <em>Passed on.</em></h2>
              </div>
              <div className="manifesto-lede-col">
                <p>Legacy Fashion brings together expressive colour, enduring craft, and sarees selected to live far beyond a season.</p>
              </div>
            </div>

            <div className="manifesto-pillars-row">
              <div className="manifesto-pillar-card">
                <b>01</b>
                <div>
                  <strong>Curated, never crowded</strong>
                  <p>Handpicked festive and bridal silks chosen with timeless restraint.</p>
                </div>
              </div>
              <div className="manifesto-pillar-card">
                <b>02</b>
                <div>
                  <strong>Transparent craft stories</strong>
                  <p>Clear product descriptions with material, colour, and care details where available.</p>
                </div>
              </div>
              <div className="manifesto-pillar-card">
                <b>03</b>
                <div>
                  <strong>Personal styling support</strong>
                  <p>Direct styling and drape guidance over WhatsApp for every occasion.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="collection" id="collection">
          <div className="collection-top-bar">
            <div>
              <p className="eyebrow"><span /> Handcrafted Weaves</p>
              <h2>The Collection</h2>
            </div>
            <div className="collection-actions-bar">
              <button
                className="collection-search-trigger"
                onClick={() => setSearchOpen(true)}
                aria-label="Open search"
              >
                <Search size={15} />
                <span>Search sarees…</span>
              </button>
              <div className="sort-inline-wrap">
                <ArrowUpDown size={13} className="sort-icon" />
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="loading"><LoaderCircle /> Curating the collection…</div>
          ) : (
            <div className="product-grid">
              {visibleProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  onAdd={addToCart}
                  onToggleWishlist={toggleWishlist}
                  isWishlisted={wishlist.some((w) => w.id === product.id)}
                />
              ))}
            </div>
          )}
          {!loading && !visibleProducts.length && (
            <div className="empty-state">
              <Sparkles />
              <h3>No sarees found</h3>
              <p>Try clearing filters or searching for a different colour, weave, or fabric.</p>
              <button
                className="explore-btn"
                onClick={() => {
                  setCategory('All')
                  setPriceFilter('all')
                  setQuery('')
                }}
              >
                View all sarees
              </button>
            </div>
          )}
        </section>

        <section className="service-strip">
          <div className="service-strip-inner">
            <div><span>01</span><div><h3>Curated with intent</h3><p>A concise edit chosen for craft, drape, and longevity.</p></div></div>
            <div><span>02</span><div><h3>WhatsApp Assistance</h3><p>Questions about colour or blouse pairing? Message us directly.</p></div></div>
            <div><span>03</span><div><h3>Delivered with care</h3><p>Beautifully packed and shipped safely across India.</p></div></div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-container">
          <div className="footer-brand">
            <BrandMark />
            <p>Sarees that outlive the moment.</p>
          </div>
          <div>
            <h4>Shop</h4>
            <a href="#collection">New arrivals</a>
            <a href="#collection">All sarees</a>
            <a href="#collection">Festive edit</a>
          </div>
          <div>
            <h4>Care & Info</h4>
            <a href="#story">Our story</a>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp Support</a>
            <a href="/privacy-policy">Privacy policy</a>
            <a href="/terms">Terms & conditions</a>
            <a href="/cookie-policy">Cookie policy</a>
            <a href="/accessibility">Accessibility</a>
            <CookieSettingsButton />
          </div>
          <div className="social">
            <h4>Follow the drape</h4>
            <a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram /> Instagram</a>
            <p className="footer-whatsapp-note">Support: +91 80150 19220</p>
          </div>
        </div>
        <p className="copyright">© {new Date().getFullYear()} Legacy Fashion by Jenifer. Product and consumer rights are governed by applicable law.</p>
      </footer>

      <CookieConsent />

      {/* Floating WhatsApp Quick Action Button for Mobile & Desktop */}
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Legacy Fashion! I have an inquiry about your saree collection.')}`}
        target="_blank"
        rel="noreferrer"
        className="floating-whatsapp-btn"
        aria-label="Chat with us on WhatsApp"
      >
        <MessageCircle size={22} />
        <span className="floating-whatsapp-text">Chat with Us</span>
      </a>

      <SearchDrawer
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        onAdd={addToCart}
        onToggleWishlist={toggleWishlist}
        wishlist={wishlist}
      />
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlist={wishlist}
        onMoveToCart={moveWishlistToCart}
        onRemove={toggleWishlist}
      />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} total={total} onChange={changeQuantity} />
      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        wishlistCount={wishlist.length}
      />
      {sharedSaree && (
        <div className="modal-overlay open" aria-hidden="false">
          <button
            className="overlay-scrim"
            onClick={() => {
              setSharedSaree(null)
              window.history.replaceState({}, '', window.location.pathname)
            }}
            aria-label="Close saree preview"
          />
          <section className="studio-modal" style={{ maxWidth: 440, textAlign: 'center' }}>
            <button
              className="icon-button modal-close"
              aria-label="Close saree preview"
              onClick={() => {
                setSharedSaree(null)
                window.history.replaceState({}, '', window.location.pathname)
              }}
            >
              <X />
            </button>
            <img
              src={sharedSaree.image_url}
              alt={sharedSaree.name}
              style={{
                width: '100%',
                maxHeight: 420,
                objectFit: 'cover',
                borderRadius: 12,
                marginBottom: 14,
              }}
            />
            <p className="eyebrow" style={{ justifyContent: 'center', marginBottom: 4 }}>
              {sharedSaree.category}
              {sharedSaree.colour ? ` · ${sharedSaree.colour}` : ''}
            </p>
            <h2 style={{ marginBottom: 14 }}>{sharedSaree.name}</h2>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                type="button"
                className="form-submit"
                style={{ marginTop: 0 }}
                onClick={() => {
                  const matched =
                    products.find((p) => p.name === sharedSaree.name) || {
                      id: `shared-${sharedSaree.name}`,
                      name: sharedSaree.name,
                      category: sharedSaree.category,
                      colour: sharedSaree.colour,
                      price: 0,
                      image_url: sharedSaree.image_url,
                    }
                  addToCart(matched)
                  setSharedSaree(null)
                  window.history.replaceState({}, '', window.location.pathname)
                }}
              >
                <ShoppingBag size={16} /> Add to Bag
              </button>
              <button
                type="button"
                className="product-whatsapp-icon-btn"
                style={{ width: 46, height: 46, flexShrink: 0 }}
                onClick={() => shareProductOnWhatsApp(sharedSaree)}
                title="Ask price on WhatsApp"
                aria-label={`Ask price for ${sharedSaree.name} on WhatsApp`}
              >
                <WhatsAppIcon size={22} />
              </button>
            </div>
          </section>
        </div>
      )}
      {toast && <div className="toast"><Check /> {toast}</div>}
    </div>
  )
}

function WhatsAppIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.13-.97-.31-1.66-.61-2.92-1.26-4.82-4.21-4.97-4.41-.15-.2-1.19-1.58-1.19-3.01 0-1.43.75-2.13 1.01-2.42.27-.29.59-.36.79-.36.2 0 .4.002.57.01.18.01.43-.07.67.51.24.59.82 2.01.89 2.16.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.35 1.45.29.15.46.13.63-.07.17-.2.73-.85.93-1.14.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.13.07.72-.17 1.4z" />
    </svg>
  )
}

function buildWhatsAppRedirectUrl(product, publicImageUrl, baseOrigin) {
  const productKey = product.slug || product.id || product.name
  const sharePageUrl = `${baseOrigin}/saree?product=${encodeURIComponent(productKey)}&name=${encodeURIComponent(product.name)}&category=${encodeURIComponent(product.category || '')}&colour=${encodeURIComponent(product.colour || '')}&img=${encodeURIComponent(publicImageUrl)}`

  const lines = [
    publicImageUrl,
    '',
    "Hello! What's the price of this saree?",
    `Saree: ${product.name} (${product.category || ''}${product.colour ? ` · ${product.colour}` : ''})`,
    `Product page: ${sharePageUrl}`,
  ]

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`
}

async function shareProductOnWhatsApp(product) {
  const rawImg = product.image_url || '/hero-saree.png'

  const baseOrigin =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'https://legacyfashion.online'
      : window.location.origin

  // Copy image to clipboard as well for instant paste if desired
  copySareeImageToClipboard(rawImg).catch(() => {})

  // If the product image is a local data: URL or a blocked temporary URL, upload it to a public HTTPS URL first
  // so WhatsApp receives the specific uploaded saree image instead of the default hero image.
  if (needsPublicUpload(rawImg)) {
    const waWindow = window.open('about:blank', '_blank')
    const uploadedUrl = await uploadImageToPublicUrl(rawImg, product.name, supabase)
    if (!uploadedUrl || needsPublicUpload(uploadedUrl)) {
      if (waWindow) waWindow.close()
      window.alert('This product image is not publicly available yet. Please upload it again from the admin portal.')
      return
    }
    const finalImgUrl = uploadedUrl

    if (uploadedUrl && !needsPublicUpload(uploadedUrl)) {
      product.image_url = uploadedUrl
      try {
        const saved = JSON.parse(localStorage.getItem('legacy-admin-products') || '[]')
        if (Array.isArray(saved) && saved.length) {
          const updated = saved.map((item) =>
            item.id === product.id || item.name === product.name
              ? { ...item, image_url: uploadedUrl }
              : item
          )
          localStorage.setItem('legacy-admin-products', JSON.stringify(updated))
        }
      } catch {
        // Ignore storage errors
      }
    }

    const targetUrl = buildWhatsAppRedirectUrl(product, finalImgUrl, baseOrigin)
    if (waWindow) {
      waWindow.location.href = targetUrl
    } else {
      window.location.href = targetUrl
    }
    return
  }

  const publicImageUrl =
    rawImg.startsWith('http://') || rawImg.startsWith('https://')
      ? rawImg
      : `${baseOrigin}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`

  const targetUrl = buildWhatsAppRedirectUrl(product, publicImageUrl, baseOrigin)
  window.open(targetUrl, '_blank', 'noopener,noreferrer')
}

function ProductCard({ product, index, onAdd, onToggleWishlist, isWishlisted }) {
  return (
    <article className={`product-card card-${index % 4}`}>
      <div className="product-image">
        <img src={product.image_url || '/hero-saree.png'} alt={product.name} loading="lazy" />
        {product.featured && <span className="product-badge">Editor’s pick</span>}
        <button
          className={`heart ${isWishlisted ? 'active' : ''}`}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={() => onToggleWishlist(product)}
        >
          <Heart fill={isWishlisted ? 'var(--wine)' : 'none'} color={isWishlisted ? 'var(--wine)' : 'currentColor'} />
        </button>
        <button className="quick-add" onClick={() => onAdd(product)}>
          <ShoppingBag /> Add to bag
        </button>
      </div>
      <div className="product-meta">
        <div>
          {product.colour && <p>{product.colour}</p>}
          <h3>{product.name}</h3>
        </div>
        <button
          type="button"
          className="product-whatsapp-icon-btn"
          onClick={() => shareProductOnWhatsApp(product)}
          aria-label={`Ask price for ${product.name} on WhatsApp`}
          title="What's the price?"
        >
          <WhatsAppIcon size={20} />
        </button>
      </div>
      <button className="mobile-add-btn" onClick={() => onAdd(product)}>
        <ShoppingBag size={14} /> Add to Bag
      </button>
    </article>
  )
}

function WishlistDrawer({ open, onClose, wishlist, onMoveToCart, onRemove }) {
  return (
    <div className={`overlay ${open ? 'open' : ''}`} aria-hidden={!open}>
      <button className="overlay-scrim" onClick={onClose} aria-label="Close wishlist" />
      <aside className="drawer wishlist-drawer" aria-label="Shopping wishlist">
        <div className="drawer-head">
          <div>
            <p>Saved pieces</p>
            <h2>Wishlist ({wishlist.length})</h2>
          </div>
          <button className="icon-button" aria-label="Close wishlist" onClick={onClose}><X /></button>
        </div>
        <div className="drawer-body">
          {!wishlist.length ? (
            <div className="empty-cart">
              <Heart size={36} color="var(--wine)" />
              <h3>Your wishlist is empty.</h3>
              <p>Tap the heart on any saree to save it to your wishlist.</p>
              <button onClick={onClose}>Explore the collection</button>
            </div>
          ) : (
            wishlist.map((item) => (
              <div className="cart-item wishlist-item" key={item.id}>
                <img src={item.image_url || '/hero-saree.png'} alt={item.name} />
                <div className="cart-details">
                  {item.colour && <p>{item.colour}</p>}
                  <h3>{item.name}</h3>
                  <strong>{Number(item.price) > 1 ? money.format(item.price) : 'Price on request'}</strong>
                  <div className="wishlist-item-actions">
                    <button className="move-to-cart-btn" onClick={() => onMoveToCart(item)}>
                      <ShoppingBag size={13} /> Move to Bag
                    </button>
                    <button
                      className="remove-wishlist-btn"
                      onClick={() => onRemove(item)}
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  )
}

function SearchDrawer({ open, onClose, products, onAdd, onToggleWishlist, wishlist }) {
  const [term, setTerm] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120)
      return () => clearTimeout(timer)
    }
  }, [open])

  const results = useMemo(() => {
    const q = term.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => {
      const text = `${p.name} ${p.category} ${p.colour} ${p.material} ${p.description || ''}`.toLowerCase()
      return text.includes(q)
    })
  }, [term, products])

  return (
    <div className={`overlay ${open ? 'open' : ''}`} aria-hidden={!open}>
      <button className="overlay-scrim" onClick={onClose} aria-label="Close search" />
      <aside className="drawer search-drawer" aria-label="Catalog search">
        <div className="drawer-head search-drawer-head">
          <div>
            <p>Catalog Search</p>
            <h2>Search Sarees</h2>
          </div>
          <button className="icon-button" aria-label="Close search" onClick={onClose}><X /></button>
        </div>

        <div className="search-drawer-top">
          <div className="search-input-box">
            <Search size={18} className="search-box-icon" />
            <input
              ref={inputRef}
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Type category, colour, fabric (e.g. Sarees, Kurti, Cotton, Lehanga)..."
              aria-label="Search sarees input"
            />
            {term && (
              <button className="search-clear-icon-btn" onClick={() => setTerm('')} aria-label="Clear search input">
                <X size={15} />
              </button>
            )}
          </div>

          {!term && (
            <div className="search-quick-tags">
              <span>Popular:</span>
              {['Sarees', 'Kurti', 'Cotton Collections', 'Lehanga', 'Garnet', 'Pure silk'].map((tag) => (
                <button key={tag} className="tag-chip" onClick={() => setTerm(tag)}>
                  {tag}
                </button>
              ))}
            </div>
          )}

          <div className="search-results-count">
            <span>{term ? `Found ${results.length} ${results.length === 1 ? 'saree' : 'sarees'}` : `All Sarees (${results.length})`}</span>
          </div>
        </div>

        {/* Live results rendered below the search input */}
        <div className="drawer-body search-drawer-results">
          {!results.length ? (
            <div className="empty-cart search-empty-state">
              <Sparkles size={32} color="var(--wine)" />
              <h3>No sarees found</h3>
              <p>We couldn't find any saree matching "{term}". Try another weave or colour.</p>
              <button onClick={() => setTerm('')}>Clear search</button>
            </div>
          ) : (
            results.map((item) => {
              const isSaved = wishlist.some((w) => w.id === item.id)
              return (
                <div className="search-item-card" key={item.id}>
                  <img src={item.image_url || '/hero-saree.png'} alt={item.name} />
                  <div className="search-item-info">
                    {item.colour && <span className="search-item-tag">{item.colour}</span>}
                    <h4>{item.name}</h4>
                  </div>
                  <div className="search-item-actions" style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <button
                      className="search-add-bag-btn"
                      onClick={() => onAdd(item)}
                      title="Add to bag"
                    >
                      <ShoppingBag size={13} /> Add
                    </button>
                    <button
                      className={`search-heart-btn ${isSaved ? 'active' : ''}`}
                      onClick={() => onToggleWishlist(item)}
                      aria-label="Save to wishlist"
                    >
                      <Heart size={15} fill={isSaved ? 'var(--wine)' : 'none'} color={isSaved ? 'var(--wine)' : 'currentColor'} />
                    </button>
                    <button
                      type="button"
                      className="product-whatsapp-icon-btn"
                      style={{ width: 30, height: 30 }}
                      onClick={() => shareProductOnWhatsApp(item)}
                      title="What's the price?"
                      aria-label={`Ask price for ${item.name} on WhatsApp`}
                    >
                      <WhatsAppIcon size={15} />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </aside>
    </div>
  )
}

function CartDrawer({ open, onClose, cart, total, onChange }) {
  return (
    <div className={`overlay ${open ? 'open' : ''}`} aria-hidden={!open}>
      <button className="overlay-scrim" onClick={onClose} aria-label="Close cart" />
      <aside className="drawer" aria-label="Shopping bag">
        <div className="drawer-head"><div><p>Your selection</p><h2>Shopping bag</h2></div><button className="icon-button" aria-label="Close shopping bag" onClick={onClose}><X /></button></div>
        <div className="drawer-body">
          {!cart.length ? <div className="empty-cart"><ShoppingBag /><h3>Your bag is waiting.</h3><p>Discover a saree made to be remembered.</p><button onClick={onClose}>Explore the collection</button></div> : cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.image_url || '/hero-saree.png'} alt="" />
              <div className="cart-details">{item.colour && <p>{item.colour}</p>}<h3>{item.name}</h3><strong>{Number(item.price) > 1 ? money.format(item.price) : 'Price on request'}</strong><div className="quantity"><button onClick={() => onChange(item.id, -1)} aria-label="Decrease quantity">{item.quantity === 1 ? <Trash2 /> : <Minus />}</button><span>{item.quantity}</span><button onClick={() => onChange(item.id, 1)} aria-label="Increase quantity"><Plus /></button></div></div>
            </div>
          ))}
        </div>
        {!!cart.length && <div className="drawer-foot"><div><span>Subtotal</span><strong>{total > cart.length ? money.format(total) : 'Price on request'}</strong></div><p>Shipping and taxes are calculated at checkout.</p><p className="no-return-notice">⚠️ All sales are final. No returns or exchanges once an order is placed.</p><button className="checkout" onClick={() => {
          const lines = cart.map(item => `• ${item.name} ×${item.quantity}${Number(item.price) > 1 ? ` — ${money.format(item.price * item.quantity)}` : ''}`).join('\n')
          const msg = `Hello! I'd like to place an order from Legacy Fashion:\n\n${lines}\n\n${total > cart.length ? `Total: ${money.format(total)}\n\n` : ''}Please confirm availability, pricing, and delivery details.`
          window.open(`https://wa.me/918015019220?text=${encodeURIComponent(msg)}`, '_blank')
        }}>Continue to checkout <ArrowRight /></button><small><LockKeyhole /> Secure checkout</small></div>}
      </aside>
    </div>
  )
}

function SellerStudio({ open, onClose, onPublished }) {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ name: '', price: '', category: 'Sarees', colour: '', material: '', description: '', stock: '1', featured: false })
  const [image, setImage] = useState(null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => data.subscription.unsubscribe()
  }, [])

  async function signIn(event) {
    event.preventDefault(); setBusy(true); setMessage('')
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })
    setMessage(error ? error.message : 'Check your email for the secure sign-in link.')
    setBusy(false)
  }

  async function publish(event) {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      if (!image) throw new Error('Add a clear saree photograph.')
      const extension = image.name.split('.').pop()?.toLowerCase() || 'jpg'
      const imagePath = `${session.user.id}/${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage.from('saree-images').upload(imagePath, image, { upsert: false })
      if (uploadError) throw uploadError
      const { data: publicUrl } = supabase.storage.from('saree-images').getPublicUrl(imagePath)
      const slug = `${form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-5)}`
      const numericPrice = form.price !== '' && form.price !== null && form.price !== undefined && Number(form.price) > 0 ? Number(form.price) : 0
      const payload = { ...form, slug, price: numericPrice, stock: Number(form.stock), image_url: publicUrl.publicUrl, owner_id: session.user.id, is_active: true }
      let { data, error } = await supabase.from('products').insert(payload).select().single()
      if (error && numericPrice === 0) {
        const retryRes = await supabase.from('products').insert({ ...payload, price: 1 }).select().single()
        data = retryRes.data
        error = retryRes.error
      }
      if (error) throw error
      onPublished(data)
      setForm({ name: '', price: '', category: 'Sarees', colour: '', material: '', description: '', stock: '1', featured: false }); setImage(null); onClose()
    } catch (error) { setMessage(error.message) }
    setBusy(false)
  }

  return (
    <div className={`modal-overlay ${open ? 'open' : ''}`} aria-hidden={!open}>
      <button className="overlay-scrim" onClick={onClose} aria-label="Close seller studio" />
      <section className="studio-modal">
        <button className="icon-button modal-close" aria-label="Close seller studio" onClick={onClose}><X /></button>
        <p className="eyebrow"><span /> Seller studio</p>
        <h2>{session ? 'Add a new saree.' : 'Publish your collection.'}</h2>
        {!isSupabaseConfigured ? (
          <div className="setup-note"><img src={BRAND_LOGO} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} /><h3>Supabase setup required</h3><p>Add the project URL and publishable key to enable secure seller sign-in, image storage, and publishing.</p></div>
        ) : !session ? (
          <form onSubmit={signIn} className="auth-form"><p>Enter your approved seller email. We’ll send you a password-free sign-in link.</p><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Please enter your email" required /></label><button className="form-submit" disabled={busy}>{busy ? <LoaderCircle /> : 'Send secure link'} <ArrowRight /></button>{message && <p className="form-message">{message}</p>}</form>
        ) : (
          <form onSubmit={publish} className="product-form">
            <div className="form-row"><label>Saree name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>Price (₹) (Optional)<input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Optional" /></label></div>
            <div className="form-row"><label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Colour<input value={form.colour} onChange={(e) => setForm({ ...form, colour: e.target.value })} required /></label></div>
            <div className="form-row"><label>Material<input value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} required /></label><label>Stock<input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required /></label></div>
            <label>Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
            <label className="upload-field"><Upload /><span>{image ? image.name : 'Upload saree photograph'}<small>JPG, PNG or WebP · up to 8 MB</small></span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImage(e.target.files?.[0] || null)} required /></label>
            <label className="checkbox"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Feature this saree</label>
            <button className="form-submit" disabled={busy}>{busy ? <><LoaderCircle /> Publishing…</> : <>Publish saree <ArrowRight /></>}</button>{message && <p className="form-message error">{message}</p>}
            <button type="button" className="sign-out" onClick={() => supabase.auth.signOut()}>Sign out of {session.user.email}</button>
          </form>
        )}
      </section>
    </div>
  )
}

function MobileMenu({ open, onClose, onOpenSearch, onOpenWishlist, wishlistCount = 0 }) {
  return (
    <div className={`mobile-panel ${open ? 'open' : ''}`}>
      <div className="mobile-panel-head">
        <BrandMark showTagline={false} />
        <button className="icon-button" onClick={onClose}><X /></button>
      </div>
      <button
        type="button"
        className="mobile-nav-btn"
        onClick={() => {
          onClose()
          onOpenSearch()
        }}
      >
        <span>Search Collection</span> <Search size={20} />
      </button>
      <a href="#collection" onClick={onClose}>New arrivals <ChevronRight /></a>
      <a href="#collection" onClick={onClose}>Silk sarees <ChevronRight /></a>
      <button
        type="button"
        className="mobile-nav-btn"
        onClick={() => {
          onClose()
          onOpenWishlist()
        }}
      >
        <span>Saved Wishlist ({wishlistCount})</span> <Heart size={20} fill={wishlistCount ? 'white' : 'none'} />
      </button>
      <a href="#story" onClick={onClose}>Our story <ChevronRight /></a>
      <p>Sarees that outlive the moment.</p>
    </div>
  )
}

export default App
