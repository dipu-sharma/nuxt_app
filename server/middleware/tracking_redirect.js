export default defineEventHandler((event) => {
  const url = event.node.req.url ? event.node.req.url.split('?')[0] : ''
  // Match /api/user/orders/:order_id/track or /user/orders/:order_id/track
  const match = url.match(/^\/(?:api\/user\/orders|user\/orders)\/([^/]+)\/track\/?$/)
  if (match) {
    const orderId = match[1]
    return sendRedirect(event, `/orders/${orderId}/track`, 302)
  }
})
