import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  Edit3,
  Eye,
  EyeOff,
  IndianRupee,
  KeyRound,
  LayoutDashboard,
  LoaderCircle,
  Lock,
  Mail,
  Minus,
  Package,
  Plus,
  PlusCircle,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react'
import { supabase } from './lib/supabase'
import { BRAND_LOGO } from './brandLogo'

function BrandMark({ showTagline = true, subtitle = 'by Jenifer' }) {
  return (
    <span className="brand-mark">
      <img src={BRAND_LOGO} alt="Legacy Fashion by Jenifer" />
      <span className="brand-copy">
        <strong className="brand-name">Legacy Fashion</strong>
        {showTagline && <span className="brand-sub">{subtitle}</span>}
      </span>
    </span>
  )
}

const categories = ['Kanjivaram', 'Handloom', 'Chanderi', 'Tissue']
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

const DEFAULT_ADMIN_EMAIL = 'admin@legacyfashion.online'
const DEFAULT_ADMIN_PASS = 'admin123'
const LOCAL_SESSION_KEY = 'legacy-admin-local-session'
const LOCAL_PRODUCTS_KEY = 'legacy-admin-products'

const INITIAL_DEMO_PRODUCTS = [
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

export default function Admin() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Auth form states
  const [authMode, setAuthMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authMsg, setAuthMsg] = useState('')
  const [authBusy, setAuthBusy] = useState(false)

  // Dashboard navigation & filters
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'inventory' | 'upload'
  const [adminSearch, setAdminSearch] = useState('')
  const [adminCategory, setAdminCategory] = useState('All')
  const [stockFilter, setStockFilter] = useState('all') // 'all' | 'low' | 'out' | 'featured'

  // Products state
  const [products, setProducts] = useState([])
  const [fetching, setFetching] = useState(true)
  const [actionBusy, setActionBusy] = useState(false)
  const [toast, setToast] = useState('')

  // Form state (supports both Create & Edit)
  const [editingProduct, setEditingProduct] = useState(null)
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

  // Auth session listener + PKCE Code exchange + Local Session Fallback
  useEffect(() => {
    const savedLocal = localStorage.getItem(LOCAL_SESSION_KEY)
    if (savedLocal) {
      try {
        setSession(JSON.parse(savedLocal))
      } catch {
        localStorage.removeItem(LOCAL_SESSION_KEY)
      }
    }

    if (!supabase) {
      setAuthLoading(false)
      return
    }

    const searchParams = new URLSearchParams(window.location.search)
    const code = searchParams.get('code')
    if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ data }) => {
        if (data?.session) {
          setSession(data.session)
          localStorage.removeItem('admin_auth_in_progress')
          window.history.replaceState(null, '', '/admin')
        }
        setAuthLoading(false)
      })
    } else {
      supabase.auth.getSession().then(({ data }) => {
        if (data?.session) {
          setSession(data.session)
          localStorage.removeItem('admin_auth_in_progress')
        }
        setAuthLoading(false)
      })
    }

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

  function getLocalProducts() {
    const raw = localStorage.getItem(LOCAL_PRODUCTS_KEY)
    if (!raw) {
      localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(INITIAL_DEMO_PRODUCTS))
      return INITIAL_DEMO_PRODUCTS
    }
    try {
      return JSON.parse(raw)
    } catch {
      return INITIAL_DEMO_PRODUCTS
    }
  }

  function saveLocalProducts(nextList) {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(nextList))
    setProducts(nextList)
  }

  // Fetch products when user is authenticated
  async function loadProducts() {
    if (!session) return
    setFetching(true)

    if (!supabase || session.isLocal) {
      setProducts(getLocalProducts())
      setFetching(false)
      return
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setProducts(data)
    } else {
      setProducts(getLocalProducts())
    }
    setFetching(false)
  }

  useEffect(() => {
    if (!session) return
    loadProducts()
  }, [session])

  // Dashboard Metrics & Analytics
  const stats = useMemo(() => {
    const totalProducts = products.length
    const totalStock = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0)
    const totalInventoryValue = products.reduce(
      (sum, p) => sum + (Number(p.price) || 0) * Math.max(Number(p.stock) || 0, 1),
      0
    )
    const avgPrice = totalProducts > 0
      ? Math.round(products.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / totalProducts)
      : 0
    const featuredCount = products.filter((p) => p.featured).length
    const lowStockItems = products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 2)
    const outOfStockItems = products.filter((p) => Number(p.stock) <= 0)

    const byCategory = categories.map((cat) => {
      const items = products.filter((p) => p.category === cat)
      const count = items.length
      const stock = items.reduce((sum, p) => sum + (Number(p.stock) || 0), 0)
      const value = items.reduce((sum, p) => sum + (Number(p.price) || 0) * Math.max(Number(p.stock) || 0, 1), 0)
      const percent = totalProducts > 0 ? Math.round((count / totalProducts) * 100) : 0
      return { category: cat, count, stock, value, percent }
    })

    return {
      totalProducts,
      totalStock,
      totalInventoryValue,
      avgPrice,
      featuredCount,
      lowStockItems,
      outOfStockItems,
      byCategory,
    }
  }, [products])

  // Filtered products for Admin Inventory
  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCat = adminCategory === 'All' || item.category === adminCategory
      const q = adminSearch.trim().toLowerCase()
      const matchesQuery =
        !q ||
        `${item.name} ${item.category} ${item.colour} ${item.material}`.toLowerCase().includes(q)

      let matchesStock = true
      if (stockFilter === 'low') matchesStock = Number(item.stock) > 0 && Number(item.stock) <= 2
      else if (stockFilter === 'out') matchesStock = Number(item.stock) <= 0
      else if (stockFilter === 'featured') matchesStock = Boolean(item.featured)

      return matchesCat && matchesQuery && matchesStock
    })
  }, [products, adminCategory, adminSearch, stockFilter])

  // Handle image selection + preview
  function handleImageChange(e) {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  function resetForm() {
    setEditingProduct(null)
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
  }

  function startEditProduct(product) {
    setEditingProduct(product)
    setForm({
      name: product.name || '',
      price: String(product.price ?? ''),
      category: product.category || 'Kanjivaram',
      colour: product.colour || '',
      material: product.material || '',
      description: product.description || '',
      stock: String(product.stock ?? 1),
      featured: Boolean(product.featured),
    })
    setImageFile(null)
    setImagePreview(product.image_url || '')
    setActiveTab('overview')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Helper: convert uploaded file to Data URL for local mode
  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  // 1. Password Sign-in
  async function handlePasswordSignIn(e) {
    e.preventDefault()
    setAuthBusy(true)
    setAuthMsg('')

    const cleanEmail = email.trim().toLowerCase()
    const customAdmins = JSON.parse(localStorage.getItem('legacy-admin-users') || '[]')
    const matchedLocalUser = customAdmins.find(
      (u) => u.email === cleanEmail && u.password === password
    )
    const isDefaultAdmin =
      cleanEmail === DEFAULT_ADMIN_EMAIL && password === DEFAULT_ADMIN_PASS

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      })

      if (!error && data?.session) {
        setSession(data.session)
        setPassword('')
        setAuthBusy(false)
        return
      }

      if (!isDefaultAdmin && !matchedLocalUser) {
        setAuthMsg(error?.message || 'Invalid login credentials.')
        setAuthBusy(false)
        return
      }
    }

    if (isDefaultAdmin || matchedLocalUser) {
      const localSession = {
        isLocal: true,
        user: {
          id: 'local-admin-id',
          email: cleanEmail,
        },
      }
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localSession))
      setSession(localSession)
      setPassword('')
      setAuthBusy(false)
      return
    }

    setAuthMsg('Invalid email or password. Default: admin@legacyfashion.online / admin123')
    setAuthBusy(false)
  }

  // 2. Password Sign-up
  async function handlePasswordSignUp(e) {
    e.preventDefault()
    setAuthBusy(true)
    setAuthMsg('')

    const cleanEmail = email.trim().toLowerCase()

    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      })

      if (!error && data?.session) {
        setSession(data.session)
        setPassword('')
        setAuthBusy(false)
        return
      }
      if (!error) {
        setAuthMsg('Admin account registered! You can now sign in with your password.')
        setAuthMode('login')
        setAuthBusy(false)
        return
      }
    }

    // Save in local admin accounts & sign in immediately
    const customAdmins = JSON.parse(localStorage.getItem('legacy-admin-users') || '[]')
    const nextAdmins = [
      ...customAdmins.filter((u) => u.email !== cleanEmail),
      { email: cleanEmail, password },
    ]
    localStorage.setItem('legacy-admin-users', JSON.stringify(nextAdmins))

    const localSession = {
      isLocal: true,
      user: {
        id: 'local-admin-id',
        email: cleanEmail,
      },
    }
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localSession))
    setSession(localSession)
    setPassword('')
    setAuthBusy(false)
  }

  // Handle Sign Out
  async function handleSignOut() {
    if (supabase) await supabase.auth.signOut()
    localStorage.removeItem('admin_auth_in_progress')
    localStorage.removeItem(LOCAL_SESSION_KEY)
    setSession(null)
    setProducts([])
    setAuthMsg('')
    setPassword('')
  }

  // Handle Create or Update Product
  async function handleCreateProduct(e) {
    e.preventDefault()
    if (!editingProduct && !imageFile) {
      setToast('Please select a saree photograph.')
      return
    }

    try {
      setActionBusy(true)

      const useLocal = !supabase || session?.isLocal
      let imageUrl = editingProduct?.image_url || ''

      // Upload new image if selected
      if (imageFile) {
        if (useLocal) {
          imageUrl = await fileToDataUrl(imageFile)
        } else {
          const extension = imageFile.name.split('.').pop()?.toLowerCase() || 'jpg'
          const imagePath = `${session.user.id}/${crypto.randomUUID()}.${extension}`

          const { error: uploadError } = await supabase.storage
            .from('saree-images')
            .upload(imagePath, imageFile, { upsert: false })

          if (uploadError) throw uploadError

          const { data: publicUrlData } = supabase.storage
            .from('saree-images')
            .getPublicUrl(imagePath)

          imageUrl = publicUrlData.publicUrl
        }
      }

      if (editingProduct) {
        const updatePayload = {
          name: form.name,
          price: Number(form.price),
          category: form.category,
          colour: form.colour,
          material: form.material,
          description: form.description,
          stock: Number(form.stock),
          featured: form.featured,
          image_url: imageUrl,
        }

        if (useLocal) {
          const updatedItem = { ...editingProduct, ...updatePayload }
          const next = products.map((p) => (p.id === editingProduct.id ? updatedItem : p))
          saveLocalProducts(next)
          setToast(`"${updatedItem.name}" updated successfully!`)
          resetForm()
        } else {
          const { data: updated, error: updateError } = await supabase
            .from('products')
            .update(updatePayload)
            .eq('id', editingProduct.id)
            .select()
            .single()

          if (updateError) throw updateError

          setProducts((current) =>
            current.map((p) => (p.id === editingProduct.id ? updated : p))
          )
          setToast(`"${updated.name}" updated successfully!`)
          resetForm()
        }
      } else {
        const slug = `${form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-5)}`
        const payload = {
          ...form,
          slug,
          price: Number(form.price),
          stock: Number(form.stock),
          image_url: imageUrl,
          owner_id: session.user.id,
          is_active: true,
        }

        if (useLocal) {
          const inserted = { ...payload, id: `local-${Date.now()}` }
          saveLocalProducts([inserted, ...products])
          setToast(`"${inserted.name}" published successfully!`)
          resetForm()
        } else {
          const { data: inserted, error: insertError } = await supabase
            .from('products')
            .insert(payload)
            .select()
            .single()

          if (insertError) throw insertError

          setProducts((current) => [inserted, ...current])
          setToast(`"${inserted.name}" published successfully!`)
          resetForm()
        }
      }
    } catch (err) {
      setToast(`Error: ${err.message}`)
    } finally {
      setActionBusy(false)
    }
  }

  // Quick Toggle Featured
  async function handleToggleFeatured(product) {
    try {
      const nextFeatured = !product.featured
      if (!supabase || session?.isLocal) {
        const next = products.map((p) =>
          p.id === product.id ? { ...p, featured: nextFeatured } : p
        )
        saveLocalProducts(next)
      } else {
        const { data, error } = await supabase
          .from('products')
          .update({ featured: nextFeatured })
          .eq('id', product.id)
          .select()
          .single()

        if (error) throw error
        setProducts((current) => current.map((p) => (p.id === product.id ? data : p)))
      }
      setToast(
        nextFeatured
          ? `"${product.name}" marked as Featured`
          : `"${product.name}" removed from Featured`
      )
    } catch (err) {
      setToast(`Error: ${err.message}`)
    }
  }

  // Quick Adjust Stock
  async function handleAdjustStock(product, delta) {
    const nextStock = Math.max(0, (Number(product.stock) || 0) + delta)
    if (nextStock === Number(product.stock)) return
    try {
      if (!supabase || session?.isLocal) {
        const next = products.map((p) =>
          p.id === product.id ? { ...p, stock: nextStock } : p
        )
        saveLocalProducts(next)
      } else {
        const { data, error } = await supabase
          .from('products')
          .update({ stock: nextStock })
          .eq('id', product.id)
          .select()
          .single()

        if (error) throw error
        setProducts((current) => current.map((p) => (p.id === product.id ? data : p)))
      }
      setToast(`Stock for "${product.name}" updated to ${nextStock}`)
    } catch (err) {
      setToast(`Error: ${err.message}`)
    }
  }

  // Handle Delete a Single Product and its Image
  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(`Are you sure you want to delete "${product.name}"? This cannot be undone.`)
    if (!confirmed) return

    try {
      setActionBusy(true)

      if (!supabase || session?.isLocal) {
        const next = products.filter((p) => p.id !== product.id)
        saveLocalProducts(next)
      } else {
        if (product.image_url?.includes('/saree-images/')) {
          const parts = product.image_url.split('/saree-images/')
          if (parts.length > 1) {
            const storagePath = decodeURIComponent(parts[1])
            await supabase.storage.from('saree-images').remove([storagePath])
          }
        }

        const { error: deleteError } = await supabase
          .from('products')
          .delete()
          .eq('id', product.id)

        if (deleteError) throw deleteError
        setProducts((current) => current.filter((p) => p.id !== product.id))
      }

      if (editingProduct?.id === product.id) resetForm()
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

      if (!supabase || session?.isLocal) {
        saveLocalProducts([])
      } else {
        const imagePaths = []
        for (const item of products) {
          if (item.image_url?.includes('/saree-images/')) {
            const parts = item.image_url.split('/saree-images/')
            if (parts.length > 1) {
              imagePaths.push(decodeURIComponent(parts[1]))
            }
          }
        }

        if (imagePaths.length > 0) {
          const { error: storageError } = await supabase.storage
            .from('saree-images')
            .remove(imagePaths)
          if (storageError) {
            console.error('Storage deletion warning:', storageError)
          }
        }

        const idsToDelete = products.map((p) => p.id)
        const { error: deleteError } = await supabase
          .from('products')
          .delete()
          .in('id', idsToDelete)

        if (deleteError) throw deleteError
        setProducts([])
      }

      resetForm()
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
          <div className="admin-header-nav">
            <button
              type="button"
              className={`admin-nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={15} />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              className={`admin-nav-tab ${activeTab === 'inventory' ? 'active' : ''}`}
              onClick={() => setActiveTab('inventory')}
            >
              <Boxes size={15} />
              <span>Catalog ({products.length})</span>
            </button>
            <button
              type="button"
              className={`admin-nav-tab ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => setActiveTab('upload')}
            >
              <PlusCircle size={15} />
              <span>{editingProduct ? 'Edit Saree' : 'Add Saree'}</span>
            </button>
          </div>
        )}

        {session && (
          <div className="admin-header-right">
            <button
              type="button"
              className="admin-refresh-btn"
              onClick={loadProducts}
              disabled={fetching}
              title="Refresh inventory"
            >
              <RefreshCw size={14} className={fetching ? 'spin-icon' : ''} />
            </button>
            <span className="admin-user-pill">{session.user.email}</span>
            <button className="admin-signout-btn" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        )}
      </header>

      {/* Main Admin Content */}
      <main className="admin-container">
        {authLoading ? (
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

            {/* Password Sign In */}
            {authMode === 'login' && (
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

            {/* Password Sign Up */}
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
                      setAuthMode('login')
                      setAuthMsg('')
                    }}
                  >
                    Already have an account? Sign In
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* Authenticated Admin Dashboard */
          <div className="admin-dashboard-shell">
            {/* Top Welcome Banner */}
            <section className="admin-welcome-banner">
              <div>
                <span className="eyebrow"><span></span> Executive Overview</span>
                <h1>Storefront Dashboard</h1>
                <p>Monitor live saree inventory, collection valuation, category balance, and catalog publishing.</p>
              </div>
              <div className="admin-banner-actions">
                <button
                  type="button"
                  className="admin-quick-upload-btn"
                  onClick={() => {
                    resetForm()
                    setActiveTab('upload')
                  }}
                >
                  <Plus size={16} />
                  <span>New Saree Listing</span>
                </button>
                <a href="/" target="_blank" rel="noreferrer" className="admin-view-store-btn">
                  <span>View Live Store</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            </section>

            {/* 4 KPI Stat Cards */}
            <section className="admin-kpi-grid" aria-label="Key store metrics">
              <div className="admin-kpi-card">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Total Sarees</span>
                  <span className="admin-kpi-icon"><Package size={18} /></span>
                </div>
                <strong className="admin-kpi-value">{stats.totalProducts}</strong>
                <span className="admin-kpi-sub">
                  Across {stats.byCategory.filter((c) => c.count > 0).length} active weave categories
                </span>
              </div>

              <div className="admin-kpi-card">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Catalog Valuation</span>
                  <span className="admin-kpi-icon gold"><IndianRupee size={18} /></span>
                </div>
                <strong className="admin-kpi-value">{money.format(stats.totalInventoryValue)}</strong>
                <span className="admin-kpi-sub">
                  Avg. {money.format(stats.avgPrice)} per saree
                </span>
              </div>

              <div className="admin-kpi-card">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Stock Units</span>
                  <span className="admin-kpi-icon"><TrendingUp size={18} /></span>
                </div>
                <strong className="admin-kpi-value">{stats.totalStock}</strong>
                <span className="admin-kpi-sub">
                  {stats.outOfStockItems.length > 0 ? (
                    <span className="kpi-alert-text">{stats.outOfStockItems.length} out of stock</span>
                  ) : stats.lowStockItems.length > 0 ? (
                    <span className="kpi-warn-text">{stats.lowStockItems.length} low stock (≤2 left)</span>
                  ) : (
                    'All items well stocked'
                  )}
                </span>
              </div>

              <div className="admin-kpi-card">
                <div className="admin-kpi-top">
                  <span className="admin-kpi-label">Editor’s Picks</span>
                  <span className="admin-kpi-icon gold"><Sparkles size={18} /></span>
                </div>
                <strong className="admin-kpi-value">{stats.featuredCount}</strong>
                <span className="admin-kpi-sub">
                  Featured on homepage showcase
                </span>
              </div>
            </section>

            {/* Category Distribution & Stock Alerts Strip (shown on Overview) */}
            {activeTab === 'overview' && (
              <section className="admin-analytics-grid">
                <div className="admin-card admin-category-panel">
                  <div className="admin-panel-head">
                    <div>
                      <span className="eyebrow"><span></span> Weave Distribution</span>
                      <h3>Collection by Category</h3>
                    </div>
                    <BarChart3 size={20} color="var(--wine)" />
                  </div>
                  <div className="category-bars-list">
                    {stats.byCategory.map((row) => (
                      <div
                        key={row.category}
                        className="category-bar-item"
                        onClick={() => {
                          setAdminCategory(row.category)
                          setActiveTab('inventory')
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setAdminCategory(row.category)
                            setActiveTab('inventory')
                          }
                        }}
                      >
                        <div className="category-bar-meta">
                          <strong>{row.category}</strong>
                          <span>
                            {row.count} {row.count === 1 ? 'saree' : 'sarees'} · {row.stock} units · {money.format(row.value)}
                          </span>
                        </div>
                        <div className="category-bar-track">
                          <div
                            className="category-bar-fill"
                            style={{ width: `${Math.max(row.percent, row.count > 0 ? 8 : 0)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-card admin-alerts-panel">
                  <div className="admin-panel-head">
                    <div>
                      <span className="eyebrow"><span></span> Inventory Health</span>
                      <h3>Stock & Restock Alerts</h3>
                    </div>
                    <AlertTriangle size={20} color="#b7791f" />
                  </div>

                  {stats.outOfStockItems.length === 0 && stats.lowStockItems.length === 0 ? (
                    <div className="admin-healthy-stock">
                      <Check size={24} />
                      <div>
                        <strong>All sarees are adequately stocked</strong>
                        <p>Items with 2 or fewer units remaining will appear here for quick restocking.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="admin-alert-list">
                      {[...stats.outOfStockItems, ...stats.lowStockItems].slice(0, 5).map((item) => (
                        <div key={item.id} className="admin-alert-row">
                          <img src={item.image_url} alt={item.name} />
                          <div className="admin-alert-info">
                            <strong>{item.name}</strong>
                            <span className={Number(item.stock) <= 0 ? 'stock-tag out' : 'stock-tag low'}>
                              {Number(item.stock) <= 0 ? 'Out of stock (0)' : `Low stock (${item.stock} left)`}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="quick-restock-btn"
                            onClick={() => handleAdjustStock(item, 1)}
                            title="Add 1 unit to stock"
                          >
                            <Plus size={13} /> +1 Stock
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Main Workspace: Form + Inventory */}
            <div
              className={`admin-layout ${
                activeTab === 'inventory' || activeTab === 'upload' ? 'single-column' : ''
              }`}
            >
              {/* Left Column: Upload / Edit Form */}
              {(activeTab === 'overview' || activeTab === 'upload') && (
                <section className="admin-card form-section">
                  <div className="section-title-wrap">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <div>
                        <span className="eyebrow">
                          <span></span> {editingProduct ? 'Update Listing' : 'New Saree'}
                        </span>
                        <h2>{editingProduct ? `Edit: ${editingProduct.name}` : 'Upload Product'}</h2>
                      </div>
                      {editingProduct && (
                        <button type="button" className="cancel-edit-btn" onClick={resetForm}>
                          <X size={14} /> Cancel Edit
                        </button>
                      )}
                    </div>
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
                          {imageFile
                            ? imageFile.name
                            : editingProduct
                              ? 'Replace saree photograph (optional)'
                              : 'Upload saree photograph'}
                          <small>JPG, PNG or WebP · up to 8 MB</small>
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleImageChange}
                          required={!editingProduct}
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
                      <span>Feature on homepage banner (Editor’s Pick)</span>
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
                          <span>{editingProduct ? 'Saving Changes…' : 'Publishing…'}</span>
                        </>
                      ) : (
                        <>
                          <span>{editingProduct ? 'Save Product Changes' : 'Publish Saree'}</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </form>
                </section>
              )}

              {/* Right Column: Inventory & Search / Filter / Quick Controls */}
              {(activeTab === 'overview' || activeTab === 'inventory') && (
                <section className="admin-card inventory-section">
                  <div className="section-title-wrap inventory-header-wrap">
                    <div>
                      <span className="eyebrow"><span></span> Live Catalog</span>
                      <h2>Manage Products ({filteredProducts.length} of {products.length})</h2>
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

                  {/* Admin Search & Filter Controls */}
                  {products.length > 0 && (
                    <div className="admin-inventory-toolbar">
                      <div className="admin-search-box">
                        <Search size={15} />
                        <input
                          type="text"
                          value={adminSearch}
                          onChange={(e) => setAdminSearch(e.target.value)}
                          placeholder="Search by name, weave, colour…"
                        />
                        {adminSearch && (
                          <button type="button" onClick={() => setAdminSearch('')} aria-label="Clear search">
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      <div className="admin-filter-pills">
                        {['All', ...categories].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            className={`admin-pill ${adminCategory === cat ? 'active' : ''}`}
                            onClick={() => setAdminCategory(cat)}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="admin-stock-filter-row">
                        {[
                          { id: 'all', label: 'All Status' },
                          { id: 'featured', label: '★ Featured' },
                          { id: 'low', label: 'Low Stock (≤2)' },
                          { id: 'out', label: 'Out of Stock' },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            className={`admin-subpill ${stockFilter === f.id ? 'active' : ''}`}
                            onClick={() => setStockFilter(f.id)}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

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
                  ) : filteredProducts.length === 0 ? (
                    <div className="empty-inventory">
                      <Search size={32} />
                      <p>No sarees match your current filter.</p>
                      <button
                        type="button"
                        className="cancel-edit-btn"
                        onClick={() => {
                          setAdminSearch('')
                          setAdminCategory('All')
                          setStockFilter('all')
                        }}
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="admin-product-table">
                      {filteredProducts.map((item) => (
                        <div key={item.id} className="admin-product-row">
                          <div className="admin-product-thumb">
                            <img src={item.image_url} alt={item.name} />
                          </div>
                          <div className="admin-product-info">
                            <div className="admin-product-title-line">
                              <h4>{item.name}</h4>
                              {item.featured && (
                                <span className="featured-mini-badge">★ Featured</span>
                              )}
                            </div>
                            <div className="admin-product-meta">
                              <span className="badge">{item.category}</span>
                              <span>{item.colour}</span>
                              <span className="price">{money.format(item.price)}</span>
                              <div className="admin-inline-stock">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStock(item, -1)}
                                  disabled={actionBusy || Number(item.stock) <= 0}
                                  title="Decrease stock"
                                >
                                  <Minus size={11} />
                                </button>
                                <span className={Number(item.stock) <= 0 ? 'stock out' : Number(item.stock) <= 2 ? 'stock low' : 'stock'}>
                                  Stock: {item.stock}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustStock(item, 1)}
                                  disabled={actionBusy}
                                  title="Increase stock"
                                >
                                  <Plus size={11} />
                                </button>
                              </div>
                            </div>
                          </div>
                          <div className="admin-product-actions">
                            <button
                              type="button"
                              className={`admin-icon-action ${item.featured ? 'featured-on' : ''}`}
                              title={item.featured ? 'Remove from Featured' : 'Mark as Featured'}
                              disabled={actionBusy}
                              onClick={() => handleToggleFeatured(item)}
                            >
                              <Star size={15} fill={item.featured ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-action"
                              title="Edit saree details"
                              disabled={actionBusy}
                              onClick={() => startEditProduct(item)}
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              className="delete-button"
                              title="Delete this saree"
                              disabled={actionBusy}
                              onClick={() => handleDeleteProduct(item)}
                            >
                              <Trash2 size={15} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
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
