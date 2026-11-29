import helmet from 'helmet'
import { fromNodeMiddleware } from 'h3'

const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        'https://apis.google.com',
        'https://www.google.com',
        'https://www.gstatic.com',
        'https://js.stripe.com',
      ],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:', 'http:'],
      connectSrc: ["'self'", 'http:', 'https:', 'ws:', 'wss:'],
      frameSrc: [
        "'self'",
        'https://accounts.google.com',
        'https://www.google.com',
        'https://recaptcha.google.com',
        'https://js.stripe.com',
        'https://hooks.stripe.com',
      ],
      frameAncestors: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: null,
    },
  },
  crossOriginEmbedderPolicy: false,
  originAgentCluster: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}

const helmetSecureMiddleware = helmet({
  ...helmetOptions,
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
})

const helmetHttpLanMiddleware = helmet({
  ...helmetOptions,
  crossOriginOpenerPolicy: false,
})

export default defineEventHandler((event) => {
  const req = event.node.req
  const res = event.node.res
  const host = String(req.headers.host || '').split(':')[0].toLowerCase()
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase()
  const isTrustworthyOrigin =
    proto === 'https' ||
    Boolean(req.socket && 'encrypted' in req.socket && req.socket.encrypted) ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]'

  const middleware = isTrustworthyOrigin ? helmetSecureMiddleware : helmetHttpLanMiddleware
  return new Promise((resolve, reject) => {
    middleware(req, res, (err) => (err ? reject(err) : resolve()))
  })
})
