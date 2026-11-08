export default function handler(req, res) {
  const {
    name = 'Legacy Fashion Saree',
    category = 'Handcrafted Weave',
    colour = '',
    img = 'https://legacyfashion.online/hero-saree.png',
  } = req.query || {}

  const safeTitle = String(name).replace(/[<>"&]/g, '')
  const safeCategory = String(category).replace(/[<>"&]/g, '')
  const safeColour = String(colour).replace(/[<>"&]/g, '')
  const safeSub = [safeCategory, safeColour].filter(Boolean).join(' · ')

  const rawImgUrl = String(img).startsWith('http')
    ? String(img)
    : `https://legacyfashion.online${String(img).startsWith('/') ? '' : '/'}${String(img)}`

  // If the image is a large PNG/WebP (like /hero-saree.png), compress via wsrv.nl to <100KB JPEG.
  // If it's already a compressed uploaded JPEG, use it directly so WhatsApp fetches the exact image without proxy issues.
  const needsProxyCompression = /\.(png|webp)(\?.*)?$/i.test(rawImgUrl) || rawImgUrl.includes('/hero-saree.png')
  const ogImage = needsProxyCompression
    ? `https://wsrv.nl/?url=${encodeURIComponent(rawImgUrl)}&w=600&output=jpg&q=82`
    : rawImgUrl

  const redirectTarget = `/?saree=${encodeURIComponent(safeTitle)}&category=${encodeURIComponent(safeCategory)}&colour=${encodeURIComponent(safeColour)}&img=${encodeURIComponent(rawImgUrl)}#collection`

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle} — Legacy Fashion</title>
    <meta property="og:type" content="product" />
    <meta property="og:site_name" content="Legacy Fashion by Jenifer" />
    <meta property="og:title" content="${safeTitle} — What's the price?" />
    <meta property="og:description" content="${safeSub || 'Handpicked Indian Saree'} · Legacy Fashion" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:secure_url" content="${ogImage}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="600" />
    <meta property="og:image:height" content="750" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle} — What's the price?" />
    <meta name="twitter:description" content="${safeSub || 'Handpicked Indian Saree'}" />
    <meta name="twitter:image" content="${ogImage}" />
    <script>
      window.location.replace(${JSON.stringify(redirectTarget)});
    </script>
  </head>
  <body style="font-family: Georgia, serif; background: #fbf8f3; color: #2b181e; text-align: center; padding: 32px;">
    <div style="max-width: 420px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.08);">
      <img src="${rawImgUrl}" alt="${safeTitle}" style="width: 100%; border-radius: 12px; object-fit: cover; max-height: 460px;" />
      <p style="margin: 14px 0 4px; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #7a2039;">${safeSub}</p>
      <h1 style="margin: 0 0 12px; font-size: 22px;">${safeTitle}</h1>
      <a href="${redirectTarget}" style="display: inline-block; background: #59162a; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 999px; font-family: sans-serif; font-size: 14px;">View Saree on Legacy Fashion</a>
    </div>
  </body>
</html>`

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
  res.status(200).send(html)
}
