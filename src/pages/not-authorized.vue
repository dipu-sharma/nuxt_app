<template>
	<div class="flex flex-col items-center justify-center h-screen">
		<h1>Not Authorized</h1>
		<p>You do not have permission to access this page.</p>
		<NuxtLink to="/">Go back to Home</NuxtLink>
	</div>
</template>

<script setup>
import { useAuthStore } from '~/stores/auth'
const authStore = useAuthStore()

onMounted(() => {
	if (!authStore.isAuthenticated) {
		navigateTo('/login')
	}
})
</script>
