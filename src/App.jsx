import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Instagram,
  LoaderCircle,
  LockKeyhole,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  UserRound,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const DEMO_PRODUCTS = [
  {
    id: 'demo-rani',
    name: 'Rani Heirloom Silk',
    slug: 'rani-heirloom-silk',
    price: 12490,
    category: 'Kanjivaram',
    colour: 'Garnet',
    material: 'Pure mulberry silk',
    description: 'A jewel-toned drape finished with a restrained antique zari border.',
    image_url: '/hero-saree.png',
    featured: true,
    stock: 3,
  },
  {
    id: 'demo-noor',
    name: 'Noor Tissue Drape',
    slug: 'noor-tissue-drape',
    price: 8790,
    category: 'Tissue',
    colour: 'Antique gold',
    material: 'Silk tissue',
    description: 'Weightless shimmer with a quiet, contemporary fall.',
    image_url: '/hero-saree.png',
    featured: false,
    stock: 5,
  },
  {
    id: 'demo-neel',
    name: 'Neel Handloom Silk',
    slug: 'neel-handloom-silk',
    price: 9650,
    category: 'Handloom',
    colour: 'Midnight',
    material: 'Handwoven silk',
    description: 'A rich evening blue with delicate selvedge detailing.',
    image_url: '/hero-saree.png',
    featured: false,
    stock: 2,
  },
  {
    id: 'demo-mogra',
    name: 'Mogra Chanderi',
    slug: 'mogra-chanderi',
    price: 7490,
    category: 'Chanderi',
    colour: 'Ivory',
    material: 'Silk cotton',
    description: 'Airy ivory silk cotton, made luminous with fine gold motifs.',
    image_url: '/hero-saree.png',
    featured: false,
    stock: 4,
  },
]

const categories = ['All', 'Kanjivaram', 'Handloom', 'Chanderi', 'Tissue']
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

function BrandMark({ showTagline = true }) {
  return (
    <span className="brand-mark">
      <img src="/brand/legacy-fashion-logo-192.png" alt="" aria-hidden="true" />
      <span className="brand-copy">
        <strong>Legacy Fashion</strong>
        {showTagline && <small>Sarees of distinction</small>}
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
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('legacy-cart') || '[]'))
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    async function loadProducts() {
      if (!isSupabaseConfigured) {
        setProducts(DEMO_PRODUCTS)
        setLoading(false)
        return
      }
      const { data, error } = await supabase
        .from('products')
        .select('id,name,slug,price,category,colour,material,description,image_url,featured,stock')
        .eq('is_active', true)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false })
      setProducts(error || !data?.length ? DEMO_PRODUCTS : data)
      setLoading(false)
    }
    loadProducts()
  }, [])

  useEffect(() => localStorage.setItem('legacy-cart', JSON.stringify(cart)), [cart])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])
  useLockBody(cartOpen || menuOpen)

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category
    const haystack = `${product.name} ${product.category} ${product.colour} ${product.material}`.toLowerCase()
    return matchesCategory && haystack.includes(query.toLowerCase())
  }), [products, category, query])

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

  return (
    <div className="site-shell">
      <div className="announcement">Complimentary shipping across India on orders above ₹5,000</div>
      <header className="header">
        <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu /></button>
        <a className="wordmark" href="#top" aria-label="Legacy Fashion home"><BrandMark /></a>
        <nav aria-label="Main navigation">
          <a href="#collection">New arrivals</a>
          <a href="#collection">Silk sarees</a>
          <a href="#story">Our story</a>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" aria-label="Search collection" onClick={() => document.querySelector('#collection-search')?.focus()}><Search /></button>
          <a href="/admin" className="studio-link"><UserRound /> Admin Studio</a>
          <button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Open cart with ${count} items`}>
            <ShoppingBag /> <span>Bag</span><b>{count}</b>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span /> The festive edit · 2026</p>
            <h1>Woven to become <em>your story.</em></h1>
            <p className="hero-lede">Thoughtfully selected sarees where centuries-old craft meets a distinctly modern point of view.</p>
            <a className="primary-cta" href="#collection">Explore the collection <ArrowRight /></a>
            <div className="hero-notes">
              <span><Check /> Authenticated weaves</span>
              <span><Check /> Authentic handpicked weaves</span>
            </div>
          </div>
          <div className="hero-visual">
            <img src="/hero-saree.png" alt="Model wearing a garnet silk saree in an architectural interior" />
            <div className="hero-card">
              <span>Editor’s pick</span>
              <strong>Rani Heirloom Silk</strong>
              <small>Pure silk · Antique zari</small>
            </div>
            <div className="vertical-copy">HANDPICKED IN INDIA</div>
          </div>
        </section>

        <section className="manifesto" id="story">
          <p>Not merely worn.</p>
          <h2>Collected. Remembered. <em>Passed on.</em></h2>
          <div className="manifesto-grid">
            <p>Legacy Fashion brings together expressive colour, enduring craft, and sarees selected to live far beyond a season.</p>
            <div className="craft-stats">
              <span><b>01</b> Curated, never crowded</span>
              <span><b>02</b> Transparent craft stories</span>
              <span><b>03</b> Personal styling support</span>
            </div>
          </div>
        </section>

        <section className="collection" id="collection">
          <div className="section-heading">
            <div><p className="eyebrow"><span /> The collection</p><h2>Find your forever piece.</h2></div>
            <div className="search-box"><Search /><input id="collection-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sarees" aria-label="Search sarees" /></div>
          </div>
          <div className="filters" role="group" aria-label="Filter by category">
            {categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          {loading ? <div className="loading"><LoaderCircle /> Curating the collection…</div> : (
            <div className="product-grid">
              {visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} onAdd={addToCart} />)}
            </div>
          )}
          {!loading && !visibleProducts.length && <div className="empty-state"><Sparkles /><h3>No sarees found</h3><p>Try a different colour, weave, or category.</p></div>}
        </section>

        <section className="service-strip">
          <div><span>01</span><h3>Curated with intent</h3><p>A concise edit chosen for craft, drape, and longevity.</p></div>
          <div><span>02</span><h3>Here for the details</h3><p>Questions about colour or blouse pairing? We’ll help.</p></div>
          <div><span>03</span><h3>Delivered with care</h3><p>Beautifully packed and shipped safely across India.</p></div>
        </section>
      </main>

      <footer>
        <div className="footer-brand"><BrandMark /><p>Sarees that outlive the moment.</p></div>
        <div><h4>Shop</h4><a href="#collection">New arrivals</a><a href="#collection">All sarees</a><a href="#collection">Festive edit</a></div>
        <div><h4>Care</h4><a href="#story">Our story</a><a href="mailto:hello@legacyfashion.in">Contact</a><a href="/admin">Admin Studio</a></div>
        <div className="social"><h4>Follow the drape</h4><a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram /> Instagram</a></div>
        <p className="copyright">© {new Date().getFullYear()} Legacy Fashion. Crafted with care in India.</p>
      </footer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} total={total} onChange={changeQuantity} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      {toast && <div className="toast"><Check /> {toast}</div>}
    </div>
  )
}

function ProductCard({ product, index, onAdd }) {
  return (
    <article className={`product-card card-${index % 4}`}>
      <div className="product-image">
        <img src={product.image_url || '/hero-saree.png'} alt={product.name} />
        {product.featured && <span className="product-badge">Editor’s pick</span>}
        <button className="heart" aria-label={`Save ${product.name}`}><Heart /></button>
        <button className="quick-add" onClick={() => onAdd(product)}><ShoppingBag /> Add to bag</button>
      </div>
      <div className="product-meta">
        <div><p>{product.category} · {product.colour}</p><h3>{product.name}</h3></div>
        <strong>{money.format(product.price)}</strong>
      </div>
      <p className="material">{product.material}</p>
    </article>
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
              <div className="cart-details"><p>{item.category}</p><h3>{item.name}</h3><strong>{money.format(item.price)}</strong><div className="quantity"><button onClick={() => onChange(item.id, -1)} aria-label="Decrease quantity">{item.quantity === 1 ? <Trash2 /> : <Minus />}</button><span>{item.quantity}</span><button onClick={() => onChange(item.id, 1)} aria-label="Increase quantity"><Plus /></button></div></div>
            </div>
          ))}
        </div>
        {!!cart.length && <div className="drawer-foot"><div><span>Subtotal</span><strong>{money.format(total)}</strong></div><p>Shipping and taxes are calculated at checkout.</p><p className="no-return-notice">⚠️ All sales are final. No returns or exchanges once an order is placed.</p><button className="checkout" onClick={() => {
          const lines = cart.map(item => `• ${item.name} ×${item.quantity} — ${money.format(item.price * item.quantity)}`).join('\n')
          const msg = `Hello! I'd like to place an order from Legacy Fashion:\n\n${lines}\n\nTotal: ${money.format(total)}\n\nPlease confirm availability and delivery details.`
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
  const [form, setForm] = useState({ name: '', price: '', category: 'Kanjivaram', colour: '', material: '', description: '', stock: '1', featured: false })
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
      const payload = { ...form, slug, price: Number(form.price), stock: Number(form.stock), image_url: publicUrl.publicUrl, owner_id: session.user.id, is_active: true }
      const { data, error } = await supabase.from('products').insert(payload).select().single()
      if (error) throw error
      onPublished(data)
      setForm({ name: '', price: '', category: 'Kanjivaram', colour: '', material: '', description: '', stock: '1', featured: false }); setImage(null); onClose()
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
          <div className="setup-note"><img src="/brand/legacy-fashion-logo-192.png" alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} /><h3>Supabase setup required</h3><p>Add the project URL and publishable key to enable secure seller sign-in, image storage, and publishing.</p></div>
        ) : !session ? (
          <form onSubmit={signIn} className="auth-form"><p>Enter your approved seller email. We’ll send you a password-free sign-in link.</p><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label><button className="form-submit" disabled={busy}>{busy ? <LoaderCircle /> : 'Send secure link'} <ArrowRight /></button>{message && <p className="form-message">{message}</p>}</form>
        ) : (
          <form onSubmit={publish} className="product-form">
            <div className="form-row"><label>Saree name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>Price (₹)<input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label></div>
            <div className="form-row"><label>Weave<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Colour<input value={form.colour} onChange={(e) => setForm({ ...form, colour: e.target.value })} required /></label></div>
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

function MobileMenu({ open, onClose }) {
  return (
    <div className={`mobile-panel ${open ? 'open' : ''}`}>
      <div className="mobile-panel-head">
        <BrandMark showTagline={false} />
        <button className="icon-button" onClick={onClose}><X /></button>
      </div>
      <a href="#collection" onClick={onClose}>New arrivals <ChevronRight /></a>
      <a href="#collection" onClick={onClose}>Silk sarees <ChevronRight /></a>
      <a href="#story" onClick={onClose}>Our story <ChevronRight /></a>
      <a href="/admin">Admin Studio <ChevronRight /></a>
      <p>Sarees that outlive the moment.</p>
    </div>
  )
}

export default App
