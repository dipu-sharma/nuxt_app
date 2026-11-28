<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="840" scrollable transition="dialog-bottom-transition">
    <v-card class="rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden border-0 shadow-2xl bg-background max-h-[88vh] sm:max-h-[90vh] flex flex-col">
      
      <!-- Top Quick Commerce 10-15 Min Header Banner (Fixed Header) -->
      <div class="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-4 text-white flex items-center justify-between flex-shrink-0 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0">
            <Icon name="mdi:lightning-bolt" class="w-6 h-6 text-yellow-300 animate-bounce" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-black tracking-widest uppercase bg-yellow-400/20 text-yellow-200 px-2 py-0.5 rounded-full border border-yellow-300/30">
                10-15 Min Superfast Delivery
              </span>
              <span class="text-[11px] opacity-80">3km Hyperlocal Zone</span>
            </div>
            <h2 class="text-lg font-bold tracking-tight">Geographical Live Order Transit</h2>
          </div>
        </div>
        <button @click="$emit('update:modelValue', false)" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
          <Icon name="mdi:close" class="w-5 h-5 text-white" />
        </button>
      </div>

      <div v-if="loading" class="flex flex-col items-center justify-center py-24 flex-1">
        <v-progress-circular indeterminate color="primary" size="48" width="3" />
        <p class="text-sm font-semibold mt-4 opacity-70">Connecting to rider GPS satellite...</p>
      </div>

      <!-- Scrollable Modal Body Content -->
      <div v-else-if="tracking" class="modal-scrollable-content p-4 sm:p-6 md:p-8 space-y-6 overflow-y-auto flex-1 min-h-0">
        
        <!-- Live ETA & Distance Top Card -->
        <div class="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card/70 backdrop-blur-xl border border-border/80 rounded-3xl p-5 shadow-sm">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 flex-shrink-0">
              <Icon name="mdi:moped" class="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <p class="text-[10px] uppercase font-bold tracking-widest text-text opacity-50">Estimated Arrival</p>
              <h3 class="text-2xl font-black text-text flex items-center gap-2">
                {{ tracking.time_remaining_minutes > 0 ? `${tracking.time_remaining_minutes} Minutes` : 'Arriving at Doorstep' }}
                <span class="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  {{ tracking.distance_km }} km away
                </span>
              </h3>
              <p class="text-xs text-text opacity-70">Order #{{ tracking.order_number }} • {{ tracking.status }}</p>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button @click="refreshTracking" class="px-3 py-2 rounded-xl text-xs font-bold bg-secondary hover:bg-secondary/80 text-text transition-colors flex items-center gap-1.5">
              <Icon name="mdi:refresh" :class="{ 'animate-spin': isRefreshing }" class="w-4 h-4" />
              <span>Live GPS Sync</span>
            </button>
            <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Live Tracking Active
            </span>
          </div>
        </div>

        <!-- Interactive Geographical Map View -->
        <div class="relative w-full h-[320px] rounded-3xl overflow-hidden border border-border shadow-inner bg-slate-900">
          
          <!-- Leaflet Map Container -->
          <div id="geo-leaflet-map" ref="mapContainer" class="w-full h-full z-0"></div>

          <!-- Interactive Fallback Canvas/SVG Overlay when Leaflet tiles load -->
          <div v-if="!leafletReady" class="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 z-10 text-white p-6">
            <!-- Simulated Graphical Vector Map of Mumbai Neighborhood -->
            <svg class="w-full h-full max-h-64" viewBox="0 0 600 280" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Grid street pattern -->
              <path d="M50 0 V280 M150 0 V280 M250 0 V280 M350 0 V280 M450 0 V280 M550 0 V280" stroke="#334155" stroke-width="1" stroke-dasharray="4 4" />
              <path d="M0 50 H600 M0 120 H600 M0 190 H600 M0 240 H600" stroke="#334155" stroke-width="1" stroke-dasharray="4 4" />
              
              <!-- Main Transit Road (Yellow/Cyan curved arterial road) -->
              <path d="M80 70 Q 250 40 320 140 T 520 210" stroke="#0ea5e9" stroke-width="8" stroke-linecap="round" opacity="0.3" />
              <path d="M80 70 Q 250 40 320 140 T 520 210" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 6" />

              <!-- Store Origin (Left) -->
              <circle cx="80" cy="70" r="16" fill="#6366f1" opacity="0.3" />
              <circle cx="80" cy="70" r="8" fill="#4f46e5" />
              <text x="80" y="42" fill="#c7d2fe" font-size="11" font-weight="bold" text-anchor="middle">🏪 Dark Store Hub</text>

              <!-- Delivery Destination (Right) -->
              <circle cx="520" cy="210" r="16" fill="#10b981" opacity="0.3" />
              <circle cx="520" cy="210" r="8" fill="#059669" />
              <text x="520" y="240" fill="#a7f3d0" font-size="11" font-weight="bold" text-anchor="middle">🏠 Your Doorstep</text>

              <!-- Dynamic Rider Marker (Center-path) -->
              <g :transform="`translate(${riderSvgX}, ${riderSvgY})`">
                <circle cx="0" cy="0" r="22" fill="#eab308" opacity="0.25">
                  <animate attributeName="r" values="16;28;16" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx="0" cy="0" r="12" fill="#eab308" />
                <text x="0" y="4" fill="#000" font-size="11" font-weight="black" text-anchor="middle">🛵</text>
                <text x="0" y="-18" fill="#fef08a" font-size="10" font-weight="bold" text-anchor="middle">{{ tracking.driver.name }}</text>
              </g>
            </svg>
          </div>

          <!-- Floating Map Info Badge -->
          <div class="absolute top-4 left-4 z-20 bg-slate-900/90 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-2 text-white shadow-xl flex items-center gap-3">
            <span class="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
            <div>
              <div class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Live Coordinates</div>
              <div class="text-xs font-mono font-bold text-emerald-400">
                Lat: {{ tracking.driver.latitude?.toFixed(4) }} | Lng: {{ tracking.driver.longitude?.toFixed(4) }}
              </div>
            </div>
          </div>

          <!-- Speed & SLA Indicator -->
          <div class="absolute bottom-4 right-4 z-20 bg-slate-900/90 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-2 text-white shadow-xl flex items-center gap-2">
            <Icon name="mdi:speedometer" class="w-4 h-4 text-cyan-400" />
            <span class="text-xs font-bold text-slate-200">Delivery SLA: &le; 3km (10-15 Min)</span>
          </div>
        </div>

        <!-- Courier & Driver Profile Card -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-card rounded-2xl p-4 border border-border flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-black text-lg flex items-center justify-center shadow-md">
                RP
              </div>
              <div>
                <h4 class="text-sm font-bold text-text">{{ tracking.driver.name }}</h4>
                <p class="text-xs text-text opacity-70">{{ tracking.driver.vehicle }} ({{ tracking.driver.vehicle_number }})</p>
                <div class="flex items-center gap-1 mt-0.5 text-amber-400 text-xs font-bold">
                  <Icon name="mdi:star" class="w-3.5 h-3.5" />
                  <span>{{ tracking.driver.rating }}</span>
                  <span class="text-text opacity-40 font-normal ml-1">Verified Partner</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <a :href="`tel:${tracking.driver.phone}`" class="w-9 h-9 rounded-full bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-colors">
                <Icon name="mdi:phone" class="w-4 h-4" />
              </a>
              <button class="w-9 h-9 rounded-full bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500 hover:text-white flex items-center justify-center transition-colors">
                <Icon name="mdi:message-text-outline" class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Hub and Destination Details -->
          <div class="bg-card rounded-2xl p-4 border border-border space-y-2 text-xs">
            <div class="flex items-start gap-2">
              <Icon name="mdi:storefront-outline" class="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
              <div>
                <span class="font-bold text-text">Dispatch Hub: </span>
                <span class="text-text opacity-80">{{ tracking.store_location.name }}</span>
              </div>
            </div>
            <div class="flex items-start gap-2">
              <Icon name="mdi:map-marker-check" class="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <div>
                <span class="font-bold text-text">Deliver To: </span>
                <span class="text-text opacity-80">{{ tracking.delivery_location.address }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 5-Stage Live Timeline -->
        <div class="bg-card rounded-3xl p-5 border border-border">
          <h4 class="text-xs uppercase tracking-widest font-black text-text opacity-50 mb-4">Live Dispatch Timeline</h4>
          <div class="space-y-4">
            <div v-for="(t, i) in tracking.timeline" :key="t.step" class="flex items-start gap-3">
              <div class="flex flex-col items-center">
                <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  :class="t.completed ? 'bg-emerald-500 text-white' : (t.current ? 'bg-amber-500 text-white animate-pulse' : 'bg-secondary text-text/40')">
                  <Icon v-if="t.completed" name="mdi:check" class="w-3.5 h-3.5" />
                  <span v-else>{{ i + 1 }}</span>
                </div>
                <div v-if="i < tracking.timeline.length - 1" class="w-0.5 h-6 bg-border mt-1"></div>
              </div>
              <div class="flex-1 -mt-0.5">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold" :class="t.completed || t.current ? 'text-text' : 'text-text/40'">{{ t.label }}</span>
                  <span v-if="t.timestamp" class="text-[10px] text-text opacity-50 font-mono">{{ formatTime(t.timestamp) }}</span>
                </div>
                <p class="text-[11px] text-text opacity-70 mt-0.5">{{ t.description }}</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Bottom Fixed Action Bar -->
      <div class="p-4 px-6 border-t border-border flex items-center justify-between bg-card/90 backdrop-blur-md flex-shrink-0">
        <NuxtLink
          :to="`/orders/${orderId}/track`"
          @click="$emit('update:modelValue', false)"
          class="text-xs font-bold text-primary hover:underline flex items-center gap-1"
        >
          <span>Open Full Page</span>
          <Icon name="mdi:arrow-right" class="w-3.5 h-3.5" />
        </NuxtLink>
        <v-btn variant="tonal" rounded="pill" color="primary" @click="$emit('update:modelValue', false)">
          Close Tracking
        </v-btn>
      </div>

    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import dayjs from 'dayjs'
import { useOrders } from '~/composables/useOrders'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  orderId: {
    type: String,
    required: true,
  }
})

const emit = defineEmits(['update:modelValue'])

const loading = ref(false)
const isRefreshing = ref(false)
const tracking = ref(null)
const mapContainer = ref(null)
const leafletReady = ref(false)
let leafletMapInstance = null
let pollInterval = null

const formatTime = (ts) => ts ? dayjs(ts).format('hh:mm A') : ''

// Computed SVG coordinates for smooth simulation fallback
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
  const startY = 70
  const endY = 210
  return startY + (endY - startY) * riderProgressRatio.value
})

const fetchTrackingData = async (silent = false) => {
  if (!props.orderId) return
  if (!silent) loading.value = true
  else isRefreshing.value = true

  try {
    const { trackOrder } = useOrders()
    const res = await trackOrder(props.orderId)
    tracking.value = res?.data || {}
    await nextTick()
    initOrUpdateLeafletMap()
  } catch (err) {
    console.error('Failed to fetch tracking data:', err)
  } finally {
    loading.value = false
    isRefreshing.value = false
  }
}

const refreshTracking = () => {
  fetchTrackingData(true)
}

// Leaflet Dynamic Integration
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
      leafletReady.value = true
    }

    // Clean existing layers
    leafletMapInstance.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        leafletMapInstance.removeLayer(layer)
      }
    })

    // Add Store Marker
    const storeIcon = L.divIcon({
      className: 'custom-hub-icon',
      html: '<div style="background: #4f46e5; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 12px rgba(79,70,229,0.5); border: 2px solid white;">🏪</div>',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })
    L.marker([sLat, sLng], { icon: storeIcon }).addTo(leafletMapInstance)
      .bindPopup(`<b>${tracking.value.store_location.name}</b><br>Dispatch Dark Store`).openPopup()

    // Add Customer Marker
    const destIcon = L.divIcon({
      className: 'custom-dest-icon',
      html: '<div style="background: #059669; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 12px rgba(5,150,105,0.5); border: 2px solid white;">🏠</div>',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    })
    L.marker([dLat, dLng], { icon: destIcon }).addTo(leafletMapInstance)
      .bindPopup('<b>Delivery Destination</b><br>Your Doorstep')

    // Add Rider Marker
    const riderIcon = L.divIcon({
      className: 'custom-rider-icon',
      html: '<div style="background: #eab308; color: black; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 0 16px rgba(234,179,8,0.8); border: 3px solid white; animation: bounce 1s infinite;">🛵</div>',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    })
    L.marker([rLat, rLng], { icon: riderIcon }).addTo(leafletMapInstance)
      .bindPopup(`<b>${tracking.value.driver.name}</b><br>${tracking.value.driver.status}`)

    // Draw Route Polyline
    if (tracking.value.route_waypoints && tracking.value.route_waypoints.length) {
      const latlngs = tracking.value.route_waypoints
      L.polyline(latlngs, { color: '#0ea5e9', weight: 5, opacity: 0.8, dashArray: '5, 8' }).addTo(leafletMapInstance)
      leafletMapInstance.fitBounds(L.latLngBounds([ [sLat, sLng], [dLat, dLng], [rLat, rLng] ]), { padding: [40, 40] })
    }
    setTimeout(() => {
      if (leafletMapInstance) leafletMapInstance.invalidateSize()
    }, 300)
  } catch (err) {
    console.warn('Leaflet render fallback to vector map:', err)
  }
}

const loadLeafletScripts = () => {
  if (typeof window === 'undefined') return
  if (document.getElementById('leaflet-css')) return

  const link = document.createElement('link')
  link.id = 'leaflet-css'
  link.rel = 'stylesheet'
  link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
  document.head.appendChild(link)

  const script = document.createElement('script')
  script.id = 'leaflet-js'
  script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
  script.onload = () => {
    initOrUpdateLeafletMap()
  }
  document.head.appendChild(script)
}

watch(() => props.modelValue, (isOpen) => {
  if (isOpen) {
    fetchTrackingData()
    // Poll every 5 seconds for live rider movement
    pollInterval = setInterval(() => {
      fetchTrackingData(true)
    }, 5000)
  } else {
    if (pollInterval) clearInterval(pollInterval)
    if (leafletMapInstance) {
      leafletMapInstance.remove()
      leafletMapInstance = null
    }
    leafletReady.value = false
  }
})

onBeforeUnmount(() => {
  if (pollInterval) clearInterval(pollInterval)
  if (leafletMapInstance) {
    leafletMapInstance.remove()
    leafletMapInstance = null
  }
})
</script>

<style scoped>
.modal-scrollable-content {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.4) transparent;
}
.modal-scrollable-content::-webkit-scrollbar {
  width: 6px;
}
.modal-scrollable-content::-webkit-scrollbar-track {
  background: transparent;
}
.modal-scrollable-content::-webkit-scrollbar-thumb {
  background-color: rgba(148, 163, 184, 0.4);
  border-radius: 9999px;
}
.modal-scrollable-content::-webkit-scrollbar-thumb:hover {
  background-color: rgba(148, 163, 184, 0.6);
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
</style>
