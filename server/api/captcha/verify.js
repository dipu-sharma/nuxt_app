// server/api/captcha/verify.js
// Server-side reCAPTCHA v3 verification proxy.
// Keeps the CAPTCHA_SECRET_KEY on the server and forwards the token to Google.
export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => ({}))
  const token = body?.token

  if (!token) {
    return { success: false, message: 'Missing captcha token' }
  }

  const secretKey = useRuntimeConfig(event).CAPTCHA_SECRET_KEY
  if (!secretKey) {
    return { success: false, message: 'CAPTCHA_SECRET_KEY is not configured' }
  }

  const remoteIp = getRequestIP(event, { xForwardedFor: true }) || undefined

  try {
    const response = await $fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      query: {
        secret: secretKey,
        response: token,
        ...(remoteIp ? { remoteip: remoteIp } : {}),
      },
    })

    return {
      success: !!response?.success,
      score: response?.score,
      action: response?.action,
      hostname: response?.hostname,
      ...(response?.['error-codes'] ? { error_codes: response['error-codes'] } : {}),
    }
  } catch (err) {
    return { success: false, message: 'Captcha verification failed' }
  }
})
