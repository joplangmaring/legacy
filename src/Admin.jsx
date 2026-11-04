import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  Package,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

function BrandMark({ showTagline = true, subtitle = 'Sarees of distinction' }) {
  return (
    <span className="brand-mark">
      <img src="/brand/legacy-fashion-logo-192.png" alt="" aria-hidden="true" />
      <span className="brand-copy">
        <strong>Legacy Fashion</strong>
        {showTagline && <small>{subtitle}</small>}
      </span>
    </span>
  )
}

const categories = ['Kanjivaram', 'Handloom', 'Chanderi', 'Tissue']
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

export default function Admin() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [authMsg, setAuthMsg] = useState('')
  const [authBusy, setAuthBusy] = useState(false)

  // Products state
  const [products, setProducts] = useState([])
  const [fetching, setFetching] = useState(true)
  const [actionBusy, setActionBusy] = useState(false)
  const [toast, setToast] = useState('')

  // Form state
  const [form, setForm] = useState({
    name: '',
    price: '',
    category: 'Kanjivaram',
    colour: '',
    material: '',
    description: '',
    stock: '1',
    featured: false,
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  // Toast auto-clear
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  // Auth session listener
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  // Fetch products when user is authenticated
  useEffect(() => {
    if (!session || !supabase) return

    async function loadProducts() {
      setFetching(true)
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data) {
        setProducts(data)
      }
      setFetching(false)
    }

    loadProducts()
  }, [session])

  // Handle image selection + preview
  function handleImageChange(e) {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  // Handle Sign In with OTP Magic Link
  async function handleSignIn(e) {
    e.preventDefault()
    setAuthBusy(true)
    setAuthMsg('')
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.href },
    })
    setAuthMsg(error ? error.message : 'Secure sign-in link has been sent to your email.')
    setAuthBusy(false)
  }

  // Handle Sign Out
  async function handleSignOut() {
    await supabase.auth.signOut()
    setSession(null)
    setProducts([])
  }

  // Handle Upload and Create Product
  async function handleCreateProduct(e) {
    e.preventDefault()
    if (!imageFile) {
      setToast('Please select a saree photograph.')
      return
    }

    try {
      setActionBusy(true)

      // 1. Upload to Supabase Storage
      const extension = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg'
      const imagePath = `${session.user.id}/${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('saree-images')
        .upload(imagePath, imageFile, { upsert: false })

      if (uploadError) throw uploadError

      const { data: publicUrlData } = supabase.storage
        .from('saree-images')
        .getPublicUrl(imagePath)

      // 2. Generate slug & payload
      const slug = `${form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-5)}`
      const payload = {
        ...form,
        slug,
        price: Number(form.price),
        stock: Number(form.stock),
        image_url: publicUrlData.publicUrl,
        owner_id: session.user.id,
        is_active: true,
      }

      // 3. Insert into Supabase table
      const { data: inserted, error: insertError } = await supabase
        .from('products')
        .insert(payload)
        .select()
        .single()

      if (insertError) throw insertError

      setProducts((current) => [inserted, ...current])
      setToast(`"${inserted.name}" published successfully!`)

      // Reset form
      setForm({
        name: '',
        price: '',
        category: 'Kanjivaram',
        colour: '',
        material: '',
        description: '',
        stock: '1',
        featured: false,
      })
      setImageFile(null)
      setImagePreview('')
    } catch (err) {
      setToast(`Error: ${err.message}`)
    } finally {
      setActionBusy(false)
    }
  }

  // Handle Delete Product and Image
  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(`Are you sure you want to delete "${product.name}"? This cannot be undone.`)
    if (!confirmed) return

    try {
      setActionBusy(true)

      // 1. Delete image from Storage if stored in saree-images
      if (product.image_url?.includes('/saree-images/')) {
        const parts = product.image_url.split('/saree-images/')
        if (parts.length > 1) {
          const storagePath = decodeURIComponent(parts[1])
          await supabase.storage.from('saree-images').remove([storagePath])
        }
      }

      // 2. Delete product from Supabase products table
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id)

      if (deleteError) throw deleteError

      // 3. Update state
      setProducts((current) => current.filter((p) => p.id !== product.id))
      setToast(`"${product.name}" was deleted.`)
    } catch (err) {
      setToast(`Error deleting: ${err.message}`)
    } finally {
      setActionBusy(false)
    }
  }

  return (
    <div className="admin-page">
      {/* Admin Header */}
      <header className="admin-header">
        <div className="admin-header-left">
          <a href="/" className="back-link">
            <ArrowLeft size={16} />
            <span>Storefront</span>
          </a>
          <BrandMark subtitle="Admin & Seller Portal" />
        </div>

        {session && (
          <div className="admin-header-right">
            <span className="admin-user-pill">{session.user.email}</span>
            <button className="admin-signout-btn" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {/* Main Admin Content */}
      <main className="admin-container">
        {!isSupabaseConfigured ? (
          <div className="admin-card setup-card" style={{ textAlign: 'center', maxWidth: 580, margin: '40px auto' }}>
            <div style={{ display: 'inline-flex', justifyContent: 'center', marginBottom: 18 }}>
              <img
                src="/brand/legacy-fashion-logo-192.png"
                alt="Legacy Fashion"
                style={{ width: 64, height: 64, objectFit: 'contain' }}
              />
            </div>
            <h2>Supabase Not Configured</h2>
            <p>
              Please provide <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in your environment file to connect the admin dashboard.
            </p>
          </div>
        ) : authLoading ? (
          <div className="admin-loading-state">
            <LoaderCircle className="spin-icon" size={32} />
            <p>Checking authentication…</p>
          </div>
        ) : !session ? (
          /* Sign-in Screen */
          <div className="admin-login-card">
            <div style={{ marginBottom: 20 }}>
              <BrandMark subtitle="Admin & Seller Portal" />
            </div>
            <span className="eyebrow"><span></span> Portal Access</span>
            <h2>Sign in to Admin</h2>
            <p>Enter your approved seller email. We will email you a secure, passwordless sign-in link.</p>
            <form onSubmit={handleSignIn} className="auth-form">
              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@legacyfashion.com"
                  required
                />
              </label>
              <button type="submit" className="primary-cta" disabled={authBusy} style={{ width: '100%', justifyContent: 'center' }}>
                {authBusy ? <LoaderCircle className="spin-icon" size={18} /> : 'Send Magic Link'}
                {!authBusy && <ArrowRight size={16} />}
              </button>
              {authMsg && <p className="form-message">{authMsg}</p>}
            </form>
          </div>
        ) : (
          /* Admin Dashboard: Form + Inventory */
          <div className="admin-layout">
            {/* Left Column: Upload Form */}
            <section className="admin-card form-section">
              <div className="section-title-wrap">
                <span className="eyebrow"><span></span> New Saree</span>
                <h2>Upload Product</h2>
              </div>

              <form onSubmit={handleCreateProduct} className="admin-product-form">
                <div className="form-row">
                  <label>
                    Saree Name
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Royal Kanjivaram"
                      required
                    />
                  </label>
                  <label>
                    Price (₹)
                    <input
                      type="number"
                      min="1"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="12990"
                      required
                    />
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Weave / Category
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Colour
                    <input
                      value={form.colour}
                      onChange={(e) => setForm({ ...form, colour: e.target.value })}
                      placeholder="e.g. Crimson Garnet"
                      required
                    />
                  </label>
                </div>

                <div className="form-row">
                  <label>
                    Material
                    <input
                      value={form.material}
                      onChange={(e) => setForm({ ...form, material: e.target.value })}
                      placeholder="e.g. Pure Mulberry Silk"
                      required
                    />
                  </label>
                  <label>
                    Stock Units
                    <input
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      placeholder="1"
                      required
                    />
                  </label>
                </div>

                <label>
                  Description
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe weave pattern, zari borders, texture, drape..."
                    required
                  />
                </label>

                {/* Image Upload Input & Preview */}
                <div className="upload-preview-container">
                  <label className="upload-field">
                    <Upload size={22} />
                    <span>
                      {imageFile ? imageFile.name : 'Upload saree photograph'}
                      <small>JPG, PNG or WebP · up to 8 MB</small>
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      required
                    />
                  </label>
                  {imagePreview && (
                    <div className="image-preview-thumbnail">
                      <img src={imagePreview} alt="Preview" />
                      <button
                        type="button"
                        className="remove-preview-btn"
                        onClick={() => {
                          setImageFile(null)
                          setImagePreview('')
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>

                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  <span>Feature on homepage banner</span>
                </label>

                <button
                  type="submit"
                  className="primary-cta"
                  disabled={actionBusy}
                  style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
                >
                  {actionBusy ? (
                    <>
                      <LoaderCircle className="spin-icon" size={18} />
                      <span>Publishing…</span>
                    </>
                  ) : (
                    <>
                      <span>Publish Saree</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            </section>

            {/* Right Column: Inventory & Delete */}
            <section className="admin-card inventory-section">
              <div className="section-title-wrap">
                <span className="eyebrow"><span></span> Live Catalog</span>
                <h2>Manage Products ({products.length})</h2>
              </div>

              {fetching ? (
                <div className="admin-loading-state">
                  <LoaderCircle className="spin-icon" size={24} />
                  <p>Loading inventory…</p>
                </div>
              ) : products.length === 0 ? (
                <div className="empty-inventory">
                  <Package size={36} />
                  <p>No products uploaded yet. Use the form on the left to add your first saree.</p>
                </div>
              ) : (
                <div className="admin-product-table">
                  {products.map((item) => (
                    <div key={item.id} className="admin-product-row">
                      <div className="admin-product-thumb">
                        <img src={item.image_url} alt={item.name} />
                      </div>
                      <div className="admin-product-info">
                        <h4>{item.name}</h4>
                        <div className="admin-product-meta">
                          <span className="badge">{item.category}</span>
                          <span>{item.colour}</span>
                          <span className="price">{money.format(item.price)}</span>
                          <span className="stock">Stock: {item.stock}</span>
                        </div>
                      </div>
                      <div className="admin-product-actions">
                        <button
                          type="button"
                          className="delete-button"
                          title="Delete saree"
                          disabled={actionBusy}
                          onClick={() => handleDeleteProduct(item)}
                        >
                          <Trash2 size={16} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="toast">
          <Check size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
