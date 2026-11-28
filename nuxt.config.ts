// nuxt.config.ts

export default defineNuxtConfig({
  // === Basic Configuration ===
  srcDir: 'src',
  future: {
    compatibilityVersion: 4,
  },
  devServer: {
    port: 5000,
  },
  ssr: true,
  compatibilityDate: '2025-01-01',

  app: {
    pageTransition: false,
    layoutTransition: false,
  },

  routeRules: {
    '/user/orders': { redirect: '/user?tab=orders' },
  },
  // === CSS & Styling ===
  css: [
    '~/assets/css/tailwind.css',
    '~/assets/css/claymorphism.css',
    '~/assets/css/neomorphism.css',
    '@mdi/font/css/materialdesignicons.min.css',
  ],

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },

  // === Modules ===
  modules: [
    '@nuxt/icon',
    '@pinia/nuxt',
    'vuetify-nuxt-module',
    '@vite-pwa/nuxt',
  ],

  icon: {
    mode: 'svg',
    serverBundle: {
      collections: ['mdi', 'ri'],
    },
  },

  // === PWA Configuration ===
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Nuxt Application',
      short_name: 'NuxtApp',
      theme_color: '#3B82F6',
      background_color: '#FFFFFF',
      display: 'standalone',
      orientation: 'portrait',
      scope: '/',
      start_url: '/',
      icons: [
        {
          src: '/pwa-192x192.svg',
          sizes: '192x192',
          type: 'image/svg+xml',
        },
        {
          src: '/pwa-512x512.svg',
          sizes: '512x512',
          type: 'image/svg+xml',
          purpose: 'any maskable',
        },
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
      ],
    },
    workbox: {
      // Do NOT cache HTML navigations so authenticated pages are never served
      // stale from the service worker across sessions.
      navigateFallback: null,
      globPatterns: ['**/*.{js,css,png,svg,ico}'],
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600,
    },
    devOptions: {
      enabled: true,
      suppressWarnings: true,
      type: 'module',
    },
  },

  // === Pinia configuration ===
  pinia: {
    storesDirs: ['./src/stores/**'],
  },

  // === Auto-imports ===
  imports: {
    dirs: ['api'],
  },

  // === Vuetify Module Settings ===
  vuetify: {
    moduleOptions: {
      /* module specific options */
    },
    vuetifyOptions: {
      labComponents: true,
      date: {
        adapter: 'vuetify',
      },
      defaults: {
        VDatePicker: {
          color: 'primary',
        },
      },
      theme: {
        defaultTheme: 'light',
        themes: {
          light: {
            dark: false,
            colors: {
              primary: "#3B82F6",
              secondary: "#F3F4F6",
              accent: "#EF4444",
              error: "#DC2626",
              info: "#3B82F6",
              success: "#10B981",
              warning: "#F59E0B",
              background: "#FFFFFF",
              surface: "#FFFFFF",
            },
          },
          dark: {
            dark: true,
            colors: {
              primary: "#60A5FA",
              secondary: "#1F2937",
              accent: "#F87171",
              error: "#EF4444",
              info: "#60A5FA",
              success: "#34D399",
              warning: "#FBBF24",
              background: "#111827",
              surface: "#1F2937",
            },
          },
          sepia: {
            dark: false,
            colors: {
              primary: "#F59E0B",
              secondary: "#FEF9C3",
              accent: "#EA580C",
              error: "#DC2626",
              info: "#F59E0B",
              success: "#10B981",
              warning: "#F59E0B",
              background: "#FEF3C7",
              surface: "#FEF3C7",
            },
          },
          blue: {
            dark: false,
            colors: {
              primary: "#2563EB",
              secondary: "#DBEAFE",
              accent: "#6366F1",
              error: "#DC2626",
              info: "#2563EB",
              success: "#10B981",
              warning: "#F59E0B",
              background: "#EFF6FF",
              surface: "#EFF6FF",
            },
          },
          green: {
            dark: false,
            colors: {
              primary: "#22C55E",
              secondary: "#DCFCE7",
              accent: "#10B981",
              error: "#DC2626",
              info: "#3B82F6",
              success: "#22C55E",
              warning: "#F59E0B",
              background: "#ECFDF5",
              surface: "#ECFDF5",
            },
          },
          coolBlue: {
            dark: true,
            colors: {
              primary: "#06B6D4",
              secondary: "#1E293B",
              accent: "#14B8A6",
              error: "#EF4444",
              info: "#06B6D4",
              success: "#10B981",
              warning: "#F59E0B",
              background: "#0F172A",
              surface: "#1E293B",
            },
          },
          glassmorphism: {
            dark: false,
            colors: {
              primary: "#667EEA",
              secondary: "#764BA2",
              accent: "#F5576C",
              error: "#DC2626",
              info: "#4FACFE",
              success: "#00F2FE",
              warning: "#FEE140",
              background: "#F0F4FF",
              surface: "rgba(255, 255, 255, 0.1)",
            },
          },
          claymorphism: {
            dark: false,
            colors: {
              primary: "#6366f1",
              secondary: "#e5e7eb",
              accent: "#4f46e5",
              error: "#ef4444",
              info: "#3b82f6",
              success: "#10b981",
              warning: "#f59e0b",
              background: "#f3f4f6",
              surface: "#e5e7eb",
            },
          },
          neomorphism: {
            dark: false,
            colors: {
              primary: "#4299e1",
              secondary: "#e2e8f0",
              accent: "#3182ce",
              error: "#e53e3e",
              info: "#3182ce",
              success: "#38a169",
              warning: "#dd6b20",
              background: "#e0e5ec",
              surface: "#e0e5ec",
            },
          },
        },
      }
    },
  },

  // === Plugins ===
  plugins: [
    '~/plugins/auth.js',
    '~/plugins/vue3-toastify.js',
    { src: '~/plugins/recaptcha-v3.js', mode: 'client' },
  ],

  // === Vite Configuration ===
  vite: {
    server: {
      watch: {
        ignored: [
          '**/node_modules/**',
          '**/dist/**',
          '**/.git/**',
        ],
      },
    },
    ssr: {
      noExternal: ['vuetify'],
    },
    build: {
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/chart.js') || id.includes('node_modules/chartjs-plugin-datalabels')) {
              return 'vendor-chartjs';
            }
            if (id.includes('node_modules/xlsx') || id.includes('node_modules/write-excel-file')) {
              return 'vendor-excel';
            }
            if (id.includes('node_modules/jspdf') || id.includes('node_modules/interactjs')) {
              return 'vendor-pdf';
            }
          },
        },
      },
    },
  },

  // === Nitro / Server Settings ===
  nitro: {
    compressPublicAssets: true,
  },

  // === Runtime Config ===
  runtimeConfig: {
    // Private keys — only available server-side
    // NOTE: no hardcoded fallback — the secret MUST come from the environment.
    NUXT_SECRET_KEY: process.env.NUXT_SECRET_KEY || '',
    CAPTCHA_SECRET_KEY: process.env.CAPTCHA_SECRET_KEY || '',
    serverApiUrl: process.env.NUXT_SERVER_API_URL || 'http://app:8000',
    API_BASE_URL: process.env.NUXT_SERVER_API_URL || 'http://app:8000',

    // Public keys — exposed to client-side (accessible via useRuntimeConfig().public)
    public: {
      // API_BASE_URL MUST be defined in the .env file for each environment.
      API_BASE_URL: process.env.API_BASE_URL || 'http://localhost:8001',
      NUXT_API_URL: process.env.NUXT_API_URL || 'http://localhost:8001',
      APP_URL: process.env.APP_URL || 'http://localhost:5000',

      // Google OAuth (SSO)
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',

      // Facebook OAuth (SSO)
      FACEBOOK_CLIENT_ID: process.env.FACEBOOK_CLIENT_ID || '',

      // Microsoft OAuth
      MICROSOFT_CLIENT_ID: process.env.MICROSOFT_CLIENT_ID || '',
      MICROSOFT_DIRECTORY_ID: process.env.MICROSOFT_DIRECTORY_ID || '',

      // reCAPTCHA
      RECAPTCHA_SITE_KEY: process.env.RECAPTCHA_SITE_KEY || '',
      CAPTCHA_Site_Key: process.env.CAPTCHA_Site_Key || '',
    },
  },

  // === DevTools (only in development) ===
  devtools: {
    enabled: process.env.NODE_ENV === 'development',
  },
})