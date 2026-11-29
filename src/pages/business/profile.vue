<template>
  <div class="p-4 sm:p-8 max-w-7xl mx-auto">
    <ClientOnly>
      <AccountProfileHub
        mode="business"
        placeholder-icon="mdi:account-box-outline"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  title: 'My Profile',
  description: 'Manage your personal profile',
  middleware: ['auth-role'],
  role: ['BUSINESS_OWNER', 'BUSINESS_MEMBER'],
  layout: 'admin'
})
</script>
