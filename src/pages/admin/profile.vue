<template>
  <div class="p-4 sm:p-8 max-w-7xl mx-auto">
    <ClientOnly>
      <AccountProfileHub
        mode="admin"
        placeholder-icon="mdi:shield-crown-outline"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  title: 'Admin Profile',
  description: 'Manage your admin profile',
  middleware: ['auth-role'],
  role: ['ADMIN'],
  layout: 'admin'
})
</script>
