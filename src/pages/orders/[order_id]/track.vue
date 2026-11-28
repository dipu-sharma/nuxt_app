<template>
  <div class="min-h-screen bg-background text-text selection:bg-primary/30 font-sans pb-16">
    <!-- Top Header Bar -->
    <header class="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/60 py-4 px-4 sm:px-8">
      <div class="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <NuxtLink
            to="/user?tab=orders"
            class="w-10 h-10 rounded-full bg-secondary/80 hover:bg-secondary flex items-center justify-center transition-colors text-text shadow-sm"
            title="Back to My Orders"
          >
            <Icon name="mdi:arrow-left" class="w-5 h-5" />
          </NuxtLink>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold text-text opacity-60 uppercase tracking-widest">Live Order Tracking</span>
              <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                Active GPS
              </span>
            </div>
            <h1 class="text-xl sm:text-2xl font-black tracking-tight text-text">
              #{{ orderId }}
            </h1>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            @click="fetchTrackingData(true)"
            :disabled="isRefreshing"
            class="px-3.5 py-2 rounded-xl text-xs font-bold bg-secondary hover:bg-secondary/80 text-text transition-all flex items-center gap-1.5 border border-border/60 shadow-sm"
          >
            <Icon name="mdi:refresh" :class="{ 'animate-spin': isRefreshing }" class="w-4 h-4" />
            <span class="hidden sm:inline">Sync GPS</span>
          </button>
          <NuxtLink
            to="/user?tab=orders"
            class="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-all shadow-sm"
          >
            My Orders
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 sm:px-8 mt-6">
      <!-- Loading State -->
      <div v-if="loading && !tracking" class="flex flex-col items-center justify-center py-32">
        <v-progress-circular indeterminate color="primary" size="56" width="4" />
        <p class="text-base font-bold mt-4 text-text">Connecting to Live Rider GPS Satellite...</p>
        <p class="text-xs text-text opacity-60 mt-1">Calibrating route waypoints within 3km delivery zone</p>
      </div>

      <!-- Error State -->
      <div v-else-if="errorMessage" class="bg-card rounded-3xl p-8 border border-border/80 text-center max-w-lg mx-auto my-16 shadow-xl">
        <div class="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4 text-red-500">
          <Icon name="mdi:alert-circle-outline" class="w-8 h-8" />
        </div>
        <h2 class="text-xl font-bold mb-2">Tracking Not Found</h2>
        <p class="text-sm opacity-70 mb-6">{{ errorMessage }}</p>
        <div class="flex items-center justify-center gap-3">
          <NuxtLink to="/user?tab=orders" class="px-6 py-2.5 rounded-full bg-primary text-white font-bold text-sm">
            View All Orders
          </NuxtLink>
          <NuxtLink to="/" class="px-6 py-2.5 rounded-full bg-secondary text-text font-bold text-sm">
            Go Home
          </NuxtLink>
        </div>
      </div>

      <!-- Main Tracking Dashboard -->
      <div v-else-if="tracking" class="space-y-6">
        
        <!-- Top Quick Commerce 10-15 Min SLA Banner -->
        <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-6 sm:p-8 text-white shadow-xl">
          <!-- Background decorative shapes -->
          <div class="absolute -right-12 -bottom-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
          
          <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="flex items-start gap-4">
              <div class="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center flex-shrink-0 shadow-lg">
                <Icon name="mdi:lightning-bolt" class="w-8 h-8 text-yellow-300 animate-bounce" />
              </div>
              <div>
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-[11px] font-black tracking-widest uppercase bg-yellow-400 text-slate-900 px-2.5 py-0.5 rounded-full shadow-sm">
                    ⚡ 10-15 MIN HYPERLOCAL
                  </span>
                  <span class="text-xs text-white/90 font-medium">3km Proximity Dark Store</span>
                </div>
                <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {{ arrivalHeading }}
                </h2>
                <p class="text-sm text-white/80 mt-1">
                  Fulfilled from <span class="font-bold underline">{{ tracking.store_location?.name || 'Local Dark Store' }}</span> • Distance: <span class="font-bold">{{ tracking.distance_km }} km</span>
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20 self-start md:self-auto">
              <div class="text-right">
                <p class="text-[10px] uppercase font-bold tracking-widest text-white/70">Estimated Arrival</p>
                <p class="text-xl font-black text-white">
                  {{ tracking.time_remaining_minutes > 0 ? `~${tracking.time_remaining_minutes} Mins` : 'At Doorstep' }}
                </p>
              </div>
              <div class="w-10 h-10 rounded-xl bg-yellow-400 text-slate-900 flex items-center justify-center font-bold text-lg shadow-sm">
                ⏱️
              </div>
            </div>
          </div>
        </div>

        <!-- Two Column Content Grid: Map (Left/Top) & Transit Info (Right/Bottom) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <!-- Geographical Map Section (8 cols on lg) -->
          <div class="lg:col-span-8 space-y-4">
            <div class="relative w-full h-[460px] rounded-3xl overflow-hidden border border-border/80 shadow-lg bg-slate-950">
              
              <!-- Map Leaflet Container -->
              <div id="full-geo-leaflet-map" ref="mapContainer" class="w-full h-full z-0"></div>

              <!-- Vector Fallback Map Canvas -->
              <div v-if="!leafletReady" class="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-white p-6 z-10">
                <svg class="w-full h-full max-h-80" viewBox="0 0 600 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <!-- Grid patterns -->
                  <path d="M60 0 V300 M160 0 V300 M260 0 V300 M360 0 V300 M460 0 V300 M560 0 V300" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4" />
                  <path d="M0 60 H600 M0 140 H600 M0 220 H600" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4" />
                  
                  <!-- Arterial Transit Polyline -->
                  <path d="M80 80 Q 250 50 330 160 T 520 230" stroke="#0284c7" stroke-width="10" stroke-linecap="round" opacity="0.3" />
                  <path d="M80 80 Q 250 50 330 160 T 520 230" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="6 6" />

                  <!-- Store Origin (Left) -->
                  <circle cx="80" cy="80" r="18" fill="#6366f1" opacity="0.35" />
                  <circle cx="80" cy="80" r="10" fill="#4f46e5" />
                  <text x="80" y="48" fill="#c7d2fe" font-size="12" font-weight="bold" text-anchor="middle">🏪 Dark Store Hub</text>

                  <!-- Doorstep Destination (Right) -->
                  <circle cx="520" cy="230" r="18" fill="#10b981" opacity="0.35" />
                  <circle cx="520" cy="230" r="10" fill="#059669" />
                  <text x="520" y="265" fill="#a7f3d0" font-size="12" font-weight="bold" text-anchor="middle">🏠 Delivery Doorstep</text>

                  <!-- Dynamic Rider Marker -->
                  <g :transform="`translate(${riderSvgX}, ${riderSvgY})`">
                    <circle cx="0" cy="0" r="26" fill="#eab308" opacity="0.3">
                      <animate attributeName="r" values="18;32;18" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="0" cy="0" r="14" fill="#eab308" />
                    <text x="0" y="5" fill="#000" font-size="13" font-weight="black" text-anchor="middle">🛵</text>
                    <text x="0" y="-22" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">
                      {{ tracking.driver?.name || 'Rider' }}
                    </text>
                  </g>
                </svg>
              </div>

              <!-- Map Overlay Controls -->
              <div class="absolute top-4 left-4 z-20 flex flex-col gap-2">
                <div class="bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-white text-xs font-semibold flex items-center gap-2 shadow-lg">
                  <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>Rider Speed: 32 km/h • SLA: &lt;15m</span>
                </div>
              </div>

              <div class="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between bg-slate-900/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 text-white text-xs">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-emerald-400">● In Transit:</span>
                  <span class="opacity-90">{{ tracking.driver?.status || 'Heading towards destination' }}</span>
                </div>
                <span class="text-[11px] opacity-60">Auto-refresh active</span>
              </div>
            </div>

            <!-- Delivery & Dark Store Address Summary -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Dark Store Hub Card -->
              <div class="bg-card rounded-2xl p-5 border border-border/80 shadow-sm space-y-2">
                <div class="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                  <Icon name="mdi:storefront" class="w-4 h-4" />
                  <span>Dispatched From</span>
                </div>
                <h3 class="text-sm font-bold text-text">{{ tracking.store_location?.name || 'Hyperlocal Dark Store Hub' }}</h3>
                <p class="text-xs text-text opacity-70 leading-relaxed">{{ tracking.store_location?.address }}</p>
                <div class="text-[10px] text-text opacity-50 font-mono">
                  GPS: {{ tracking.store_location?.latitude }}, {{ tracking.store_location?.longitude }}
                </div>
              </div>

              <!-- Customer Doorstep Card -->
              <div class="bg-card rounded-2xl p-5 border border-border/80 shadow-sm space-y-2">
                <div class="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-wider">
                  <Icon name="mdi:home-map-marker" class="w-4 h-4" />
                  <span>Delivering To</span>
                </div>
                <h3 class="text-sm font-bold text-text">Customer Doorstep</h3>
                <p class="text-xs text-text opacity-70 leading-relaxed">{{ tracking.delivery_location?.address }}</p>
                <div class="text-[10px] text-text opacity-50 font-mono">
                  GPS: {{ tracking.delivery_location?.latitude }}, {{ tracking.delivery_location?.longitude }}
                </div>
              </div>
            </div>

          </div>

          <!-- Rider Info & Progress Timeline (4 cols on lg) -->
          <div class="lg:col-span-4 space-y-6">
            
            <!-- Delivery Partner Profile Card -->
            <div class="bg-card rounded-3xl p-6 border border-border/80 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-black uppercase tracking-widest text-text opacity-50">Delivery Partner</span>
                <span class="inline-flex items-center gap-1 text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  ★ {{ tracking.driver?.rating || '4.9' }}
                </span>
              </div>

              <div class="flex items-center gap-4">
                <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-900 flex items-center justify-center font-black text-2xl shadow-md flex-shrink-0">
                  🛵
                </div>
                <div>
                  <h3 class="text-lg font-bold text-text">{{ tracking.driver?.name || 'Ramesh Patel' }}</h3>
                  <p class="text-xs text-text opacity-70">{{ tracking.driver?.role || 'Quick Express Runner' }}</p>
                  <p class="text-xs font-semibold text-primary mt-0.5">{{ tracking.driver?.vehicle || 'Electric Scooter' }}</p>
                </div>
              </div>

              <div class="pt-3 border-t border-border flex items-center justify-between text-xs">
                <span class="text-text opacity-60">Vehicle Number:</span>
                <span class="font-mono font-bold text-text bg-secondary px-2.5 py-1 rounded-lg border border-border">
                  {{ tracking.driver?.vehicle_number || 'MH-02-EQ-4412' }}
                </span>
              </div>

              <a
                :href="`tel:${tracking.driver?.phone || '+919820123456'}`"
                class="w-full py-3 rounded-2xl bg-secondary hover:bg-secondary/80 text-text font-bold text-xs flex items-center justify-center gap-2 border border-border/80 transition-colors shadow-sm"
              >
                <Icon name="mdi:phone" class="w-4 h-4 text-emerald-500" />
                <span>Call Delivery Partner</span>
              </a>
            </div>

            <!-- Real-time 5-Stage Timeline -->
            <div class="bg-card rounded-3xl p-6 border border-border/80 shadow-sm space-y-4">
              <div class="flex items-center justify-between mb-2">
                <span class="text-[10px] font-black uppercase tracking-widest text-text opacity-50">Live Order Status</span>
                <span class="text-xs font-bold text-primary">{{ tracking.status }}</span>
              </div>

              <div class="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                <div
                  v-for="(step, idx) in tracking.timeline"
                  :key="idx"
                  class="relative"
                >
                  <!-- Timeline Node Dot -->
                  <div
                    class="absolute -left-6 top-1 w-4 h-4 rounded-full flex items-center justify-center border-2 transition-all duration-300"
                    :class="[
                      step.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : step.current
                        ? 'bg-primary border-primary ring-4 ring-primary/20 animate-pulse'
                        : 'bg-card border-border text-transparent'
                    ]"
                  >
                    <Icon v-if="step.completed" name="mdi:check" class="w-2.5 h-2.5" />
                  </div>

                  <div>
                    <div class="flex items-center justify-between">
                      <h4
                        class="text-xs font-bold"
                        :class="step.current ? 'text-primary' : step.completed ? 'text-text' : 'text-text opacity-40'"
                      >
                        {{ step.label }}
                      </h4>
                      <span v-if="step.timestamp" class="text-[10px] text-text opacity-50 font-mono">
                        {{ formatTime(step.timestamp) }}
                      </span>
                    </div>
                    <p class="text-[11px] text-text opacity-60 mt-0.5 leading-relaxed">
                      {{ step.description }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Quick Navigation Action -->
            <div class="text-center">
              <NuxtLink
                to="/user?tab=orders"
                class="text-xs font-bold text-text opacity-60 hover:opacity-100 hover:underline inline-flex items-center gap-1"
              >
                <span>← Return to Order History</span>
              </NuxtLink>
            </div>

          </div>

        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import dayjs from 'dayjs'
import { useOrders } from '~/composables/useOrders'

const route = useRoute()
const orderId = computed(() => route.params.order_id || '')

const loading = ref(true)
const isRefreshing = ref(false)
const errorMessage = ref('')
const tracking = ref(null)
const mapContainer = ref(null)
const leafletReady = ref(false)
let leafletMapInstance = null
let pollTimer = null

const formatTime = (ts) => ts ? dayjs(ts).format('hh:mm A') : ''

const arrivalHeading = computed(() => {
  if (!tracking.value) return 'Superfast Hyperlocal Transit'
  const mins = tracking.value.time_remaining_minutes
  if (mins <= 0) return 'Arriving at your doorstep right now!'
  if (mins === 1) return 'Arriving in 1 minute!'
  return `Arriving in ~${mins} minutes`
})

// Progress ratio for SVG simulation fallback
const riderProgressRatio = computed(() => {
  if (!tracking.value) return 0.5
  const prog = tracking.value.progress_percentage || 50
  return Math.max(0.1, Math.min(0.95, prog / 100))
})

const riderSvgX = computed(() => {
  const startX = 80
  const endX = 520
  return startX + (endX - startX) * riderProgressRatio.value
})

const riderSvgY = computed(() => {
  const startY = 80
  const endY = 230
  return startY + (endY - startY) * riderProgressRatio.value
})

const fetchTrackingData = async (silent = false) => {
  if (!orderId.value) return
  if (!silent) loading.value = true
  else isRefreshing.value = true
  errorMessage.value = ''

  try {
    const { trackOrder } = useOrders()
    const res = await trackOrder(orderId.value)
    if (res && res.data) {
      tracking.value = res.data
      await nextTick()
      initOrUpdateLeafletMap()
    } else {
      errorMessage.value = res?.message || 'Unable to retrieve tracking details.'
    }
  } catch (err) {
    console.error('Failed to fetch tracking data:', err)
    errorMessage.value = err?.data?.message || err?.message || 'Order tracking not available.'
  } finally {
    loading.value = false
    isRefreshing.value = false
  }
}

// Leaflet Map Integration with dynamic OpenStreetMap tiles & animated rider marker
const initOrUpdateLeafletMap = () => {
  if (typeof window === 'undefined') return
  if (!tracking.value || !mapContainer.value) return

  const L = window.L
  if (!L) {
    loadLeafletScripts()
    return
  }

  const sLat = tracking.value.store_location?.latitude || 19.0620
  const sLng = tracking.value.store_location?.longitude || 72.8340
  const dLat = tracking.value.delivery_location?.latitude || 19.0596
  const dLng = tracking.value.delivery_location?.longitude || 72.8295
  const rLat = tracking.value.driver?.latitude || sLat
  const rLng = tracking.value.driver?.longitude || sLng

  try {
    if (!leafletMapInstance) {
      leafletMapInstance = L.map(mapContainer.value, {
        zoomControl: true,
        attributionControl: false
      }).setView([rLat, rLng], 15)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(leafletMapInstance)
    }

    // Clear existing vector layers
    leafletMapInstance.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline || layer instanceof L.Circle) {
        leafletMapInstance.removeLayer(layer)
      }
    })

    // Store Hub Marker (Purple/Indigo)
    const storeIcon = L.divIcon({
      html: `
        <div style="background:#4f46e5;color:white;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 4px 12px rgba(79,70,229,0.5);border:2px solid white;">
          🏪
        </div>
      `,
      className: 'leaflet-custom-store-pin',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    })
    L.marker([sLat, sLng], { icon: storeIcon })
      .addTo(leafletMapInstance)
      .bindPopup(`<b>Dark Store Hub</b><br>${tracking.value.store_location?.name || ''}`)

    // Doorstep Destination Marker (Emerald)
    const destIcon = L.divIcon({
      html: `
        <div style="background:#059669;color:white;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 4px 12px rgba(5,150,105,0.5);border:2px solid white;">
          🏠
        </div>
      `,
      className: 'leaflet-custom-dest-pin',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    })
    L.marker([dLat, dLng], { icon: destIcon })
      .addTo(leafletMapInstance)
      .bindPopup('<b>Customer Doorstep</b><br>Delivery Location')

    // Live Rider Marker (Yellow radar animated)
    const riderIcon = L.divIcon({
      html: `
        <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
          <div style="position:absolute;inset:0;background:rgba(234,179,8,0.4);border-radius:50%;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>
          <div style="position:relative;background:#eab308;color:#000;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:bold;box-shadow:0 4px 14px rgba(234,179,8,0.6);border:2px solid #fff;">
            🛵
          </div>
        </div>
      `,
      className: 'leaflet-custom-rider-pin',
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    })
    L.marker([rLat, rLng], { icon: riderIcon })
      .addTo(leafletMapInstance)
      .bindPopup(`<b>${tracking.value.driver?.name || 'Rider'}</b><br>${tracking.value.driver?.status || 'Delivering'}`)

    // Polyline Route from waypoints
    const routePoints = (tracking.value.route_waypoints && tracking.value.route_waypoints.length)
      ? tracking.value.route_waypoints
      : [[sLat, sLng], [rLat, rLng], [dLat, dLng]]

    L.polyline(routePoints, {
      color: '#0284c7',
      weight: 5,
      opacity: 0.8,
      dashArray: '8, 8',
    }).addTo(leafletMapInstance)

    // Fit map bounds
    const bounds = L.latLngBounds([[sLat, sLng], [dLat, dLng], [rLat, rLng]])
    leafletMapInstance.fitBounds(bounds, { padding: [40, 40] })
    leafletReady.value = true
  } catch (e) {
    console.warn('Leaflet render error:', e)
    leafletReady.value = false
  }
}

const loadLeafletScripts = () => {
  if (typeof window === 'undefined') return
  if (document.getElementById('leaflet-css')) {
    setTimeout(initOrUpdateLeafletMap, 300)
    return
  }

  const css = document.createElement('link')
  css.id = 'leaflet-css'
  css.rel = 'stylesheet'
  css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
  document.head.appendChild(css)

  const script = document.createElement('script')
  script.id = 'leaflet-js'
  script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
  script.onload = () => {
    initOrUpdateLeafletMap()
  }
  document.head.appendChild(script)
}

watch(
  orderId,
  (newId) => {
    if (newId) {
      fetchTrackingData()
    }
  }
)

onMounted(() => {
  fetchTrackingData()
  // Auto-sync GPS every 8 seconds
  pollTimer = setInterval(() => {
    fetchTrackingData(true)
  }, 8000)
})

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
  if (leafletMapInstance) {
    leafletMapInstance.remove()
    leafletMapInstance = null
  }
})
</script>

<style scoped>
@keyframes ping {
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}
</style>
