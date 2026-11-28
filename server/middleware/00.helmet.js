import helmet from 'helmet'
import { fromNodeMiddleware } from 'h3'

const helmetMiddleware = helmet({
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
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
})

export default fromNodeMiddleware(helmetMiddleware)
