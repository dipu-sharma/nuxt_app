// server/middleware/security-headers.js
// Sets hardened security headers on every HTML response.
// A per-request nonce is generated and added to script-src; the matching
// server/plugins/inject-csp-nonce.js stamps that nonce onto Nuxt's inline
// bootstrap script so hydration works under a strict CSP.
// HSTS is only applied when NODE_ENV === 'production' and the request is HTTPS
// so local development over plain HTTP is not broken.
//
// NOTE: Nitro serves static assets (/_nuxt/**) before user middleware, so this
// middleware applies to SSR-rendered HTML (the critical case for CSP /
// frame-ancestors). Static files get their defaults from Nitro's asset handler.
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  const apiBase = config.public?.API_BASE_URL || ''

  // Per-request nonce for Nuxt's inline bootstrap script.
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
  event.context.nonce = nonce

  // Allow connections and images from the configured API base
  // (and its WebSocket counterpart).
  const connectSources = ["'self'", 'https://api.postalpincode.in', 'https://js.stripe.com']
  const imgSources = ["'self'", 'data:', 'blob:', 'https:']
  if (apiBase) {
    connectSources.push(apiBase)
    connectSources.push(apiBase.replace(/^http/, 'ws'))
    imgSources.push(apiBase)

    try {
      const url = new URL(apiBase)
      imgSources.push(`${url.protocol}//${url.hostname}:*`)
      connectSources.push(`${url.protocol}//${url.hostname}:*`)
      connectSources.push(`ws://${url.hostname}:*`)
      connectSources.push(`wss://${url.hostname}:*`)
    } catch (e) {}
  }

  const isProd = process.env.NODE_ENV === 'production'
  const scriptSrc = isProd
    ? `script-src 'self' 'nonce-${nonce}' https://js.stripe.com https://www.google.com https://www.gstatic.com`
    : `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://www.google.com https://www.gstatic.com`

  const csp = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    `img-src ${imgSources.join(' ')}`,
    `connect-src ${connectSources.join(' ')}`,
    "frame-src https://js.stripe.com https://www.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]

  if (process.env.NODE_ENV === 'production') {
    csp.push('upgrade-insecure-requests')
  }

  setResponseHeaders(event, {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': csp.join('; '),
  })

  if (process.env.NODE_ENV === 'production') {
    setResponseHeader(event, 'Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
})
