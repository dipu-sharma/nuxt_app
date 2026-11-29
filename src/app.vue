<template>
	<div id="__app">
		<GlobalPageLoader />
		<VitePwaManifest />
		<NuxtLayout>
			<NuxtPage :page-key="route => route.path" />
		</NuxtLayout>
	</div>
</template>

<script setup>
import { useThemeStore } from '~/stores/themeStore'
import { useThemeIntegration } from '~/composables/useThemeIntegration'
import { useNotifications } from '~/composables/useNotifications'

const themeStore = useThemeStore()
useThemeIntegration()

// Initialize real-time global websocket notifications
useNotifications()

useHead({
	htmlAttrs: {
		'data-theme': () => themeStore.currentTheme,
	},
	script: [
		{
			// Inline anti-flicker script executes before initial paint
			innerHTML: `(function(){try{var m=document.cookie.match(/(?:^|; )theme=([^;]*)/);var t=(m?decodeURIComponent(m[1]):null)||localStorage.getItem('theme')||'light';document.documentElement.setAttribute('data-theme',t);}catch(e){}})()`,
			type: 'text/javascript',
		},
	],
})
</script>

<style>
/* Global styles */
body {
	background-color: rgb(var(--color-background));
	color: rgb(var(--color-text));
}

html, body {
	overflow-x: hidden;
}
</style>
