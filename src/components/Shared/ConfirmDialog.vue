<template>
	<v-dialog v-model="isOpen" persistent :max-width="maxWidth" @keydown.esc="close">
		<v-card class="rounded-xl px-3 py-2">
			<v-card-title class="text-center text-lg font-bold text-text">
				{{ title }}
			</v-card-title>
			<v-card-text class="text-center text-slate-600 pt-0">
				{{ message }}
			</v-card-text>
			<v-card-actions class="justify-center pb-4">
				<v-btn variant="outlined" color="grey" class="text-none" :disabled="loading" @click="close">
					{{ cancelText }}
				</v-btn>
				<v-btn color="error" :loading="loading" class="text-none" @click="emit('confirm')">
					{{ confirmText }}
				</v-btn>
			</v-card-actions>
		</v-card>
	</v-dialog>
</template>

<script setup>
const props = defineProps({
	modelValue: { type: Boolean, default: false },
	title: { type: String, default: 'Confirm Delete' },
	message: { type: String, default: 'Are you sure you want to delete this item?' },
	confirmText: { type: String, default: 'Delete' },
	cancelText: { type: String, default: 'Cancel' },
	maxWidth: { type: String, default: '400px' },
	loading: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const isOpen = computed({
	get: () => props.modelValue,
	set: (value) => emit('update:modelValue', value),
})

const close = () => {
	if (props.loading) return
	isOpen.value = false
}
</script>
