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

    // 1. Freeimage.host public API (returns permanent direct https://iili.io/...jpg URL that works with wsrv.nl & WhatsApp)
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

    // 2. Catbox.moe (returns permanent direct https://files.catbox.moe/...jpg URL)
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
      // Fall through
    }

    return res.status(502).json({ error: 'Image upload failed' })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Upload error' })
  }
}
