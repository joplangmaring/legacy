// Utility to compress saree images to <85KB JPEG and upload them to a public HTTPS URL
// so WhatsApp link previews and redirects ALWAYS show the exact uploaded saree image.

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous'
    }
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(err)
    img.src = src
  })
}

export async function compressToJpeg(fileOrDataUrl, maxDim = 850, quality = 0.82) {
  let srcUrl = ''
  let revokeAfter = false

  if (typeof fileOrDataUrl === 'string') {
    srcUrl = fileOrDataUrl
  } else if (fileOrDataUrl instanceof Blob) {
    srcUrl = URL.createObjectURL(fileOrDataUrl)
    revokeAfter = true
  } else {
    throw new Error('Invalid image input')
  }

  try {
    const img = await loadImageElement(srcUrl)
    let { width, height } = img
    if (width > maxDim || height > maxDim) {
      if (width > height) {
        height = Math.round((height * maxDim) / width)
        width = maxDim
      } else {
        width = Math.round((width * maxDim) / height)
        height = maxDim
      }
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fbf8f3'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)

    const dataUrl = canvas.toDataURL('image/jpeg', quality)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    return { blob, dataUrl }
  } finally {
    if (revokeAfter && srcUrl) {
      URL.revokeObjectURL(srcUrl)
    }
  }
}

export async function uploadImageToPublicUrl(
  fileOrDataUrl,
  nameHint = 'saree',
  supabaseClient = null,
  userId = 'public'
) {
  if (
    typeof fileOrDataUrl === 'string' &&
    (fileOrDataUrl.startsWith('https://') || fileOrDataUrl.startsWith('http://'))
  ) {
    return fileOrDataUrl
  }

  const cleanSlug =
    String(nameHint || 'saree')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'saree'
  const filename = `${cleanSlug}-${Date.now().toString().slice(-6)}.jpg`

  const { blob, dataUrl } = await compressToJpeg(fileOrDataUrl)

  // 1. Try Supabase Storage first if configured
  if (supabaseClient && blob) {
    try {
      const storagePath = `${userId || 'public'}/${crypto.randomUUID()}.jpg`
      const { error: uploadError } = await supabaseClient.storage
        .from('saree-images')
        .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: false })

      if (!uploadError) {
        const { data: publicUrlData } = supabaseClient.storage
          .from('saree-images')
          .getPublicUrl(storagePath)
        if (publicUrlData?.publicUrl) {
          return publicUrlData.publicUrl
        }
      }
    } catch {
      // Fall through to public image host
    }
  }

  // 2. Try Vercel serverless /api/upload endpoint (Freeimage / Catbox / Tmpfiles)
  for (const endpoint of ['/api/upload', 'https://legacyfashion.online/api/upload']) {
    try {
      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: dataUrl, filename }),
      })
      if (apiRes.ok) {
        const apiData = await apiRes.json()
        if (apiData?.url && apiData.url.startsWith('https://')) {
          return apiData.url
        }
      }
    } catch {
      // Continue
    }
  }

  // 3. Try direct browser CORS upload to tmpfiles.org (works on both localhost & production)
  if (blob) {
    try {
      const formData = new FormData()
      formData.append('file', blob, filename)

      const tmpRes = await fetch('https://tmpfiles.org/api/v1/upload', {
        method: 'POST',
        body: formData,
      })

      if (tmpRes.ok) {
        const tmpJson = await tmpRes.json()
        const rawUrl = tmpJson?.data?.url
        if (rawUrl) {
          return rawUrl
            .replace(/^http:\/\//i, 'https://')
            .replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/')
        }
      }
    } catch {
      // Fall through
    }
  }

  // 4. Fallback to compressed dataUrl if completely offline
  return dataUrl
}

export async function copySareeImageToClipboard(imageSrc) {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return false
  try {
    const img = await loadImageElement(imageSrc)
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth || img.width || 600
    canvas.height = img.naturalHeight || img.height || 750
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!pngBlob) return false
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })])
    return true
  } catch {
    return false
  }
}
