import { useEffect, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  Package,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

function BrandMark({ showTagline = true, subtitle = 'Sarees of distinction' }) {
  return (
    <span className="brand-mark">
      <img src="/brand/legacy-fashion-logo-192.png" alt="Legacy Fashion" />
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

  // Auth form states
  const [authMode, setAuthMode] = useState('password') // 'password' | 'signup' | 'magic'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authMsg, setAuthMsg] = useState('')
  const [authSuccess, setAuthSuccess] = useState(false)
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
    const timer = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  // Auth session listener + PKCE Code exchange
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }

    // 1. Check if returning from email link with PKCE auth code in URL
    const searchParams = new URLSearchParams(window.location.search)
    const code = searchParams.get('code')
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
        if (data?.session) {
          setSession(data.session)
          localStorage.removeItem('admin_auth_in_progress')
          window.history.replaceState(null, '', '/admin')
        }
        setAuthLoading(false)
      })
    } else {
      // 2. Check existing session
      supabase.auth.getSession().then(({ data }) => {
        if (data?.session) {
          setSession(data.session)
          localStorage.removeItem('admin_auth_in_progress')
        }
        setAuthLoading(false)
      })
    }

    // 3. Listen to auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession) {
        setSession(nextSession)
        localStorage.removeItem('admin_auth_in_progress')
        setAuthLoading(false)
        if (window.location.hash || window.location.search) {
          window.history.replaceState(null, '', '/admin')
        }
      }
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

  // 1. Password Sign-in (Instant, NO email limits!)
  async function handlePasswordSignIn(e) {
    e.preventDefault()
    setAuthBusy(true)
    setAuthMsg('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setAuthMsg(error.message)
    } else if (data?.session) {
      setSession(data.session)
      setPassword('')
    }
    setAuthBusy(false)
  }

  // 2. Password Sign-up (Create new admin user)
  async function handlePasswordSignUp(e) {
    e.preventDefault()
    setAuthBusy(true)
    setAuthMsg('')

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setAuthMsg(error.message)
    } else if (data?.session) {
      setSession(data.session)
      setPassword('')
    } else {
      setAuthMsg('Admin account registered! You can now sign in with your password.')
      setAuthMode('password')
    }
    setAuthBusy(false)
  }

  // 3. Magic Link Sign-in (Fallback)
  async function handleMagicSignIn(e) {
    e.preventDefault()
    setAuthBusy(true)
    setAuthMsg('')
    setAuthSuccess(false)

    localStorage.setItem('admin_auth_in_progress', 'true')

    const targetRedirectUrl = window.location.origin.includes('localhost')
      ? `${window.location.origin}/admin`
      : 'https://legacyfashion.online/admin'

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: targetRedirectUrl },
    })

    if (error) {
      setAuthMsg(error.message)
      setAuthSuccess(false)
    } else {
      setAuthSuccess(true)
      setAuthMsg(`Verification link sent! Check your inbox for ${email}.`)
    }
    setAuthBusy(false)
  }

  // Handle Sign Out
  async function handleSignOut() {
    await supabase.auth.signOut()
    localStorage.removeItem('admin_auth_in_progress')
    setSession(null)
    setProducts([])
    setAuthSuccess(false)
    setAuthMsg('')
    setPassword('')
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

  // Handle Delete a Single Product and its Image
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
      setToast(`"${product.name}" and its image were deleted.`)
    } catch (err) {
      setToast(`Error deleting: ${err.message}`)
    } finally {
      setActionBusy(false)
    }
  }

  // Handle Delete ALL Products and ALL Images
  async function handleDeleteAllProducts() {
    if (products.length === 0) return

    const confirmed = window.confirm(
      `⚠️ PERMANENT ACTION:\n\nAre you sure you want to DELETE ALL ${products.length} products and their uploaded images from storage?\n\nThis cannot be undone.`
    )
    if (!confirmed) return

    try {
      setActionBusy(true)

      // 1. Extract all image paths from storage
      const imagePaths = []
      for (const item of products) {
        if (item.image_url?.includes('/saree-images/')) {
          const parts = item.image_url.split('/saree-images/')
          if (parts.length > 1) {
            imagePaths.push(decodeURIComponent(parts[1]))
          }
        }
      }

      // 2. Delete all images from Supabase Storage in batch
      if (imagePaths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from('saree-images')
          .remove(imagePaths)
        if (storageError) {
          console.error('Storage deletion warning:', storageError)
        }
      }

      // 3. Delete all products from Supabase Database
      const idsToDelete = products.map((p) => p.id)
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .in('id', idsToDelete)

      if (deleteError) throw deleteError

      // 4. Clear local state
      setProducts([])
      setToast('All products and images were permanently deleted.')
    } catch (err) {
      setToast(`Error deleting all: ${err.message}`)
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

            {/* Auth Mode Tabs */}
            <div className="auth-tab-row">
              <button
                type="button"
                className={`auth-tab-btn ${authMode === 'password' || authMode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('password')
                  setAuthMsg('')
                }}
              >
                Password Login
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${authMode === 'magic' ? 'active' : ''}`}
                onClick={() => {
                  setAuthMode('magic')
                  setAuthMsg('')
                  setAuthSuccess(false)
                }}
              >
                Magic Link
              </button>
            </div>

            {/* Mode 1: Password Sign In */}
            {authMode === 'password' && (
              <form onSubmit={handlePasswordSignIn} className="admin-auth-form">
                <div className="auth-field-group">
                  <label htmlFor="admin-email">Email Address</label>
                  <div className="input-with-icon">
                    <Mail size={16} className="field-icon" />
                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@legacyfashion.online"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field-group">
                  <label htmlFor="admin-password">Password</label>
                  <div className="input-with-icon">
                    <Lock size={16} className="field-icon" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={authBusy}
                >
                  {authBusy ? (
                    <>
                      <LoaderCircle className="spin-icon" size={18} />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    <>
                      <Lock size={15} />
                      <span>Sign In with Password</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
                {authMsg && <p className="form-message error">{authMsg}</p>}

                <div className="auth-mode-switch">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup')
                      setAuthMsg('')
                    }}
                  >
                    Need an admin account? Register here
                  </button>
                </div>
              </form>
            )}

            {/* Mode 2: Password Sign Up */}
            {authMode === 'signup' && (
              <form onSubmit={handlePasswordSignUp} className="admin-auth-form">
                <div className="auth-field-group">
                  <label htmlFor="signup-email">Admin Email</label>
                  <div className="input-with-icon">
                    <Mail size={16} className="field-icon" />
                    <input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@legacyfashion.online"
                      required
                    />
                  </div>
                </div>

                <div className="auth-field-group">
                  <label htmlFor="signup-password">Create Password</label>
                  <div className="input-with-icon">
                    <KeyRound size={16} className="field-icon" />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Choose a strong password (min 6 chars)"
                      minLength={6}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={authBusy}
                >
                  {authBusy ? (
                    <>
                      <LoaderCircle className="spin-icon" size={18} />
                      <span>Creating account…</span>
                    </>
                  ) : (
                    <>
                      <KeyRound size={15} />
                      <span>Create Admin Account</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
                {authMsg && <p className="form-message error">{authMsg}</p>}

                <div className="auth-mode-switch">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('password')
                      setAuthMsg('')
                    }}
                  >
                    Already have an account? Sign In
                  </button>
                </div>
              </form>
            )}

            {/* Mode 3: Magic Link OTP */}
            {authMode === 'magic' && (
              authSuccess ? (
                <div className="auth-success-card">
                  <div className="auth-success-icon">
                    <Check size={24} />
                  </div>
                  <h3>Check your inbox</h3>
                  <p>
                    We emailed a verification link to <strong>{email}</strong>.
                  </p>
                  <button
                    type="button"
                    className="auth-resend-btn"
                    onClick={() => {
                      setAuthSuccess(false)
                      setAuthMsg('')
                    }}
                  >
                    Send another email
                  </button>
                </div>
              ) : (
                <form onSubmit={handleMagicSignIn} className="admin-auth-form">
                  <div className="auth-field-group">
                    <label htmlFor="magic-email">Email Address</label>
                    <div className="input-with-icon">
                      <Mail size={16} className="field-icon" />
                      <input
                        id="magic-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@legacyfashion.online"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={authBusy}
                  >
                    {authBusy ? (
                      <>
                        <LoaderCircle className="spin-icon" size={18} />
                        <span>Sending link…</span>
                      </>
                    ) : (
                      <>
                        <Mail size={16} />
                        <span>Send Magic Link</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                  {authMsg && <p className="form-message error">{authMsg}</p>}
                </form>
              )
            )}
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

            {/* Right Column: Inventory & Delete All / Individual Delete */}
            <section className="admin-card inventory-section">
              <div className="section-title-wrap inventory-header-wrap">
                <div>
                  <span className="eyebrow"><span></span> Live Catalog</span>
                  <h2>Manage Products ({products.length})</h2>
                </div>

                {products.length > 0 && (
                  <button
                    type="button"
                    className="delete-all-btn"
                    disabled={actionBusy}
                    onClick={handleDeleteAllProducts}
                    title="Permanently delete all items and images"
                  >
                    <Trash2 size={15} />
                    <span>Delete All Items</span>
                  </button>
                )}
              </div>

              {fetching ? (
                <div className="admin-loading-state">
                  <LoaderCircle className="spin-icon" size={24} />
                  <p>Loading inventory…</p>
                </div>
              ) : products.length === 0 ? (
                <div className="empty-inventory">
                  <Package size={36} />
                  <p>No products in the catalog yet. Use the form on the left to upload your first saree.</p>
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
                          title="Delete this saree"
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
