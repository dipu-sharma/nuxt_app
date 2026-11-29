<template>
	<ClientOnly>
		<Transition name="page-loader-fade">
			<div v-if="isPageLoading" class="fixed inset-0 z-[9998] pointer-events-none">
				<!-- Top Progress Bar -->
				<div class="fixed top-0 left-0 right-0 h-1 z-[9999] overflow-hidden bg-primary/15 pointer-events-none">
					<div
						class="h-full w-1/3 rounded-full page-loader-bar"
						style="background: linear-gradient(90deg, rgb(var(--color-primary)), rgb(var(--color-accent, var(--color-primary))))"
					/>
				</div>

				<!-- Centered Backdrop & Spinner -->
				<div class="w-full h-full flex items-center justify-center bg-black/15 backdrop-blur-[1.5px]">
					<div
						class="flex items-center gap-3.5 px-6 py-4 rounded-2xl shadow-2xl border"
						style="
							background-color: rgb(var(--color-card));
							color: rgb(var(--color-text));
							border-color: rgb(var(--color-border));
						"
					>
						<div
							class="w-6 h-6 rounded-full border-[3px] border-t-transparent animate-spin"
							style="border-color: rgb(var(--color-primary)); border-top-color: transparent"
						/>
						<span class="text-sm font-semibold tracking-wide">Loading...</span>
					</div>
				</div>
			</div>
		</Transition>
	</ClientOnly>
</template>

<script setup lang="ts">
import { usePageLoader } from '~/composables/usePageLoader'

const { isPageLoading } = usePageLoader()
</script>

<style scoped>
.page-loader-fade-enter-active,
.page-loader-fade-leave-active {
	transition: opacity 0.15s ease;
}

.page-loader-fade-enter-from,
.page-loader-fade-leave-to {
	opacity: 0;
}

.page-loader-bar {
	animation: page-loader-slide 1.1s ease-in-out infinite;
}

@keyframes page-loader-slide {
	0% {
		transform: translateX(-100%);
	}
	100% {
		transform: translateX(350%);
	}
}
</style>
