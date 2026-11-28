<template>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400" fill="none" class="w-full max-w-md drop-shadow-xl">
    <defs>
      <linearGradient id="bg-grad-login" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#6366F1" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#A855F7" stop-opacity="0.05" />
      </linearGradient>
      <linearGradient id="card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="100%" stop-color="#F8FAFC" />
      </linearGradient>
      <linearGradient id="primary-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4F46E5" />
        <stop offset="100%" stop-color="#7C3AED" />
      </linearGradient>
      <linearGradient id="accent-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#06B6D4" />
        <stop offset="100%" stop-color="#3B82F6" />
      </linearGradient>
      <linearGradient id="success-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#10B981" />
        <stop offset="100%" stop-color="#059669" />
      </linearGradient>
      <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#4F46E5" flood-opacity="0.12" />
      </filter>
      <filter id="badge-shadow" x="-20%" y="-20%" width="140%" height="140%" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity="0.08" />
      </filter>
    </defs>

    <!-- Ambient background glow circles -->
    <circle cx="250" cy="200" r="160" fill="url(#bg-grad-login)" />
    <circle cx="380" cy="110" r="60" fill="#06B6D4" fill-opacity="0.1" filter="blur(20px)" />
    <circle cx="120" cy="290" r="70" fill="#7C3AED" fill-opacity="0.1" filter="blur(25px)" />

    <!-- Main Central Device/Card -->
    <g filter="url(#shadow)">
      <!-- Base card -->
      <rect x="130" y="60" width="240" height="280" rx="24" fill="url(#card-grad)" stroke="#E2E8F0" stroke-width="2" />
      
      <!-- Device top notch / header -->
      <rect x="210" y="72" width="80" height="6" rx="3" fill="#CBD5E1" />
      
      <!-- User Avatar Circle -->
      <circle cx="250" cy="130" r="34" fill="url(#primary-grad)" />
      <!-- Avatar Icon -->
      <path d="M250 122 A10 10 0 1 0 250 142 A10 10 0 1 0 250 122 Z" fill="#FFFFFF" fill-opacity="0.95" />
      <path d="M233 154 C233 145 241 143 250 143 C259 143 267 145 267 154" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" />
      
      <!-- Greeting line placeholders -->
      <rect x="185" y="180" width="130" height="10" rx="5" fill="#1E293B" fill-opacity="0.8" />
      <rect x="205" y="198" width="90" height="6" rx="3" fill="#94A3B8" />

      <!-- Mock form fields on card -->
      <rect x="160" y="222" width="180" height="26" rx="8" fill="#F1F5F9" stroke="#E2E8F0" />
      <circle cx="176" cy="235" r="4" fill="#6366F1" />
      <rect x="190" y="232" width="80" height="6" rx="3" fill="#94A3B8" />

      <rect x="160" y="258" width="180" height="26" rx="8" fill="#F1F5F9" stroke="#E2E8F0" />
      <circle cx="176" cy="271" r="4" fill="#6366F1" />
      <rect x="190" y="268" width="60" height="6" rx="3" fill="#94A3B8" />

      <!-- Mock login button -->
      <rect x="160" y="295" width="180" height="28" rx="8" fill="url(#primary-grad)" />
      <rect x="225" y="306" width="50" height="6" rx="3" fill="#FFFFFF" />
    </g>

    <!-- Floating Badge 1: Verified Security Shield (Top Left) -->
    <g filter="url(#badge-shadow)">
      <rect x="60" y="100" width="110" height="64" rx="16" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="92" cy="132" r="18" fill="url(#success-grad)" fill-opacity="0.15" />
      <!-- Shield Icon -->
      <path d="M92 121 L101 125 V133 C101 138 97 142 92 144 C87 142 83 138 83 133 V125 Z" fill="url(#success-grad)" />
      <path d="M89 132 L91 134 L96 129" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <!-- Text lines -->
      <rect x="118" y="123" width="40" height="6" rx="3" fill="#1E293B" />
      <rect x="118" y="135" width="28" height="5" rx="2.5" fill="#10B981" />
    </g>

    <!-- Floating Badge 2: Key & Auth (Bottom Right) -->
    <g filter="url(#badge-shadow)">
      <rect x="330" y="220" width="120" height="70" rx="16" fill="#FFFFFF" stroke="#E2E8F0" />
      <circle cx="362" cy="255" r="18" fill="url(#accent-grad)" fill-opacity="0.15" />
      <!-- Lock Icon -->
      <rect x="355" y="251" width="14" height="11" rx="2.5" fill="url(#accent-grad)" />
      <path d="M358 251 V247 C358 244.8 359.8 243 362 243 C364.2 243 366 244.8 366 247 V251" fill="none" stroke="url(#accent-grad)" stroke-width="2" stroke-linecap="round" />
      <circle cx="362" cy="256.5" r="1.5" fill="#FFFFFF" />
      <!-- Text lines -->
      <rect x="388" y="246" width="46" height="6" rx="3" fill="#1E293B" />
      <rect x="388" y="258" width="34" height="5" rx="2.5" fill="#64748B" />
    </g>

    <!-- Floating Decorative Particles -->
    <circle cx="105" cy="235" r="5" fill="#4F46E5" fill-opacity="0.4" />
    <circle cx="390" cy="100" r="7" fill="#06B6D4" fill-opacity="0.4" />
    <circle cx="300" cy="40" r="4" fill="#A855F7" fill-opacity="0.5" />
    <rect x="380" y="160" width="8" height="8" rx="2" fill="#F59E0B" fill-opacity="0.6" transform="rotate(45 380 160)" />
    <rect x="85" y="60" width="8" height="8" rx="2" fill="#6366F1" fill-opacity="0.5" transform="rotate(25 85 60)" />
  </svg>
</template>
