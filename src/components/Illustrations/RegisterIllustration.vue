<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400" fill="none" class="w-full max-w-md drop-shadow-xl">
    <defs>
      <linearGradient id="bg-grad-reg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#3B82F6" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#6366F1" stop-opacity="0.05" />
      </linearGradient>
      <linearGradient id="reg-card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="100%" stop-color="#F8FAFC" />
      </linearGradient>
      <linearGradient id="reg-primary-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#3B82F6" />
        <stop offset="100%" stop-color="#6366F1" />
      </linearGradient>
      <linearGradient id="reg-cyan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#06B6D4" />
        <stop offset="100%" stop-color="#3B82F6" />
      </linearGradient>
      <linearGradient id="reg-emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#10B981" />
        <stop offset="100%" stop-color="#059669" />
      </linearGradient>
      <filter id="reg-shadow" x="-10%" y="-10%" width="130%" height="130%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#3B82F6" flood-opacity="0.12" />
      </filter>
      <filter id="reg-badge-shadow" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity="0.08" />
      </filter>
    </defs>

    <!-- Ambient background glow circles -->
    <circle cx="250" cy="200" r="160" fill="url(#bg-grad-reg)" />
    <circle cx="120" cy="110" r="60" fill="#6366F1" fill-opacity="0.1" filter="blur(20px)" />
    <circle cx="380" cy="290" r="70" fill="#06B6D4" fill-opacity="0.1" filter="blur(25px)" />

    <!-- Main Central Account Registration Card -->
    <g filter="url(#reg-shadow)">
      <!-- Base card -->
      <rect x="130" y="55" width="240" height="290" rx="24" fill="url(#reg-card-grad)" stroke="#E2E8F0" stroke-width="2" />
      
      <!-- Top Bar -->
      <rect x="150" y="75" width="40" height="10" rx="5" fill="#3B82F6" />
      <rect x="195" y="75" width="40" height="10" rx="5" fill="#E2E8F0" />
      <rect x="240" y="75" width="40" height="10" rx="5" fill="#E2E8F0" />
      <circle cx="345" cy="80" r="6" fill="#10B981" />

      <!-- Big Welcome Icon Header -->
      <circle cx="250" cy="130" r="32" fill="url(#reg-primary-grad)" />
      <!-- User Plus Icon -->
      <path d="M246 122 A9 9 0 1 0 246 140 A9 9 0 1 0 246 122 Z" fill="#FFFFFF" fill-opacity="0.95" />
      <path d="M231 151 C231 143 238 141 246 141 C254 141 261 143 261 151" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
      <!-- Plus symbol -->
      <path d="M263 125 V133 M259 129 H267" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />

      <!-- Account Details Heading -->
      <rect x="175" y="176" width="150" height="9" rx="4.5" fill="#1E293B" />
      <rect x="195" y="193" width="110" height="6" rx="3" fill="#94A3B8" />

      <!-- Form Inputs Mock -->
      <rect x="155" y="212" width="190" height="24" rx="7" fill="#F1F5F9" stroke="#E2E8F0" />
      <circle cx="170" cy="224" r="3.5" fill="#3B82F6" />
      <rect x="182" y="221" width="70" height="6" rx="3" fill="#94A3B8" />

      <rect x="155" y="242" width="190" height="24" rx="7" fill="#F1F5F9" stroke="#E2E8F0" />
      <circle cx="170" cy="254" r="3.5" fill="#3B82F6" />
      <rect x="182" y="251" width="90" height="6" rx="3" fill="#94A3B8" />

      <rect x="155" y="272" width="190" height="24" rx="7" fill="#F1F5F9" stroke="#E2E8F0" />
      <circle cx="170" cy="284" r="3.5" fill="#10B981" />
      <rect x="182" y="281" width="60" height="6" rx="3" fill="#94A3B8" />

      <!-- Submit Action Button -->
      <rect x="155" y="304" width="190" height="26" rx="8" fill="url(#reg-primary-grad)" />
      <rect x="225" y="314" width="50" height="6" rx="3" fill="#FFFFFF" />
    </g>

    <!-- Floating Badge 1: Instant Setup / Rocket (Top Right) -->
    <g filter="url(#reg-badge-shadow)">
      <rect x="330" y="90" width="120" height="65" rx="16" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="360" cy="122" r="18" fill="url(#reg-cyan-grad)" fill-opacity="0.15" />
      <!-- Rocket / Fast Launch icon -->
      <path d="M366 112 C366 112 363 118 357 121 C355 122 353 125 354 127 C355 129 357 129 359 128 C362 126 368 122 368 122 Z" fill="url(#reg-cyan-grad)" />
      <path d="M354 127 L350 131" stroke="url(#reg-cyan-grad)" stroke-width="2" stroke-linecap="round" />
      <circle cx="363" cy="117" r="1.5" fill="#FFFFFF" />
      <!-- Text lines -->
      <rect x="386" y="114" width="46" height="6" rx="3" fill="#1E293B" />
      <rect x="386" y="125" width="32" height="5" rx="2.5" fill="#06B6D4" />
    </g>

    <!-- Floating Badge 2: Free Account Active (Bottom Left) -->
    <g filter="url(#reg-badge-shadow)">
      <rect x="55" y="230" width="120" height="65" rx="16" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="85" cy="262" r="18" fill="url(#reg-emerald-grad)" fill-opacity="0.15" />
      <!-- Checkmark Badge -->
      <circle cx="85" cy="262" r="9" fill="url(#reg-emerald-grad)" />
      <path d="M82 262 L84.5 264.5 L88.5 259.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <!-- Text lines -->
      <rect x="110" y="254" width="48" height="6" rx="3" fill="#1E293B" />
      <rect x="110" y="265" width="35" height="5" rx="2.5" fill="#10B981" />
    </g>

    <!-- Decorative Sparkles / Floating Dots -->
    <circle cx="95" cy="170" r="5" fill="#3B82F6" fill-opacity="0.4" />
    <circle cx="410" cy="210" r="6" fill="#10B981" fill-opacity="0.4" />
    <rect x="100" y="80" width="8" height="8" rx="2" fill="#6366F1" fill-opacity="0.5" transform="rotate(20 100 80)" />
    <rect x="390" y="45" width="8" height="8" rx="2" fill="#F59E0B" fill-opacity="0.6" transform="rotate(45 390 45)" />
  </svg>
</template>
