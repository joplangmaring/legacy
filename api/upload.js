export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { imageBase64, filename = 'saree.jpg' } = req.body || {}
    if (!imageBase64) {
      return res.status(400).json({ error: 'Missing imageBase64' })
    }

    const base64Clean = String(imageBase64).replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(base64Clean, 'base64')

    // 1. Try Freeimage.host public API (permanent direct JPEG URL)
    try {
      const formBody = new URLSearchParams()
      formBody.append('key', '6d207e02198a847aa98d0a2a901485a5')
      formBody.append('action', 'upload')
      formBody.append('source', base64Clean)
      formBody.append('format', 'json')

      const freeImgRes = await fetch('https://freeimage.host/api/1/upload', {
        method: 'POST',
        body: formBody,
      })

      if (freeImgRes.ok) {
        const freeImgData = await freeImgRes.json()
        if (freeImgData?.image?.url) {
          return res.status(200).json({ url: freeImgData.image.url })
        }
      }
    } catch {
      // Fall through to next provider
    }

    // 2. Try Catbox.moe (permanent direct image URL)
    try {
      const catboxForm = new FormData()
      catboxForm.append('reqtype', 'fileupload')
      catboxForm.append('fileToUpload', new Blob([buffer], { type: 'image/jpeg' }), filename)

      const catboxRes = await fetch('https://catbox.moe/user/api.php', {
        method: 'POST',
        body: catboxForm,
      })

      if (catboxRes.ok) {
        const textUrl = (await catboxRes.text()).trim()
        if (textUrl.startsWith('https://')) {
          return res.status(200).json({ url: textUrl })
        }
      }
    } catch {
      // Fall through to next provider
    }

    // 3. Try Tmpfiles.org
    try {
      const tmpForm = new FormData()
      tmpForm.append('file', new Blob([buffer], { type: 'image/jpeg' }), filename)

      const tmpRes = await fetch('https://tmpfiles.org/api/v1/upload', {
        method: 'POST',
        body: tmpForm,
      })

      if (tmpRes.ok) {
        const tmpData = await tmpRes.json()
        const rawUrl = tmpData?.data?.url
        if (rawUrl) {
          const directUrl = rawUrl
            .replace(/^http:\/\//i, 'https://')
            .replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/')
          return res.status(200).json({ url: directUrl })
        }
      }
    } catch {
      // Fall through
    }

    return res.status(502).json({ error: 'All public image hosts failed' })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Upload error' })
  }
}
