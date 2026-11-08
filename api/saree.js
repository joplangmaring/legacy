export default function handler(req, res) {
  const {
    name = 'Legacy Fashion Saree',
    category = 'Handcrafted Weave',
    colour = '',
    img = 'https://legacyfashion.online/hero-saree.png',
  } = req.query || {}

  const safeTitle = String(name).replace(/[<>"&]/g, '')
  const safeSub = [category, colour].filter(Boolean).join(' · ').replace(/[<>"&]/g, '')
  const rawImgUrl = String(img).startsWith('http')
    ? String(img)
    : `https://legacyfashion.online${String(img).startsWith('/') ? '' : '/'}${String(img)}`

  // Compress & convert to <100KB JPEG so WhatsApp always renders the rich image preview card
  const optimizedOgImage = `https://wsrv.nl/?url=${encodeURIComponent(rawImgUrl)}&w=600&output=jpg&q=82`

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${safeTitle} — Legacy Fashion</title>
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Legacy Fashion" />
    <meta property="og:title" content="${safeTitle} — What's the price?" />
    <meta property="og:description" content="${safeSub || 'Handpicked Indian Saree'} · Legacy Fashion" />
    <meta property="og:image" content="${optimizedOgImage}" />
    <meta property="og:image:secure_url" content="${optimizedOgImage}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="600" />
    <meta property="og:image:height" content="750" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle} — What's the price?" />
    <meta name="twitter:description" content="${safeSub || 'Handpicked Indian Saree'}" />
    <meta name="twitter:image" content="${optimizedOgImage}" />
    <script>
      window.location.replace('/#collection');
    </script>
  </head>
  <body style="font-family: sans-serif; text-align: center; padding: 40px;">
    <p>Redirecting to <a href="/#collection">${safeTitle}</a>…</p>
  </body>
</html>`

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=3600')
  res.status(200).send(html)
}
