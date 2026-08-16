<template>
	<div>
		<form @submit.prevent="onSubmit">
			<button type="submit" :disabled="isVerifying">
				{{ isVerifying ? 'Verifying...' : 'Submit' }}
			</button>
		</form>
	</div>
</template>

<script setup>
import { useReCaptcha } from 'vue-recaptcha-v3'

const recaptchaToken = ref(null)
const recaptchaInstance = useReCaptcha()
const isVerifying = ref(false)

const emit = defineEmits(['verified', 'error'])

const recaptcha = async () => {
	if (!recaptchaInstance) return null
	await recaptchaInstance?.recaptchaLoaded()
	const token = await recaptchaInstance?.executeRecaptcha('submit')
	return token
}

const onSubmit = async () => {
	try {
		const token = await recaptcha()
		if (!token) {
			emit('error', 'reCAPTCHA token could not be obtained')
			return
		}

		isVerifying.value = true
		// Verify the token on the server (secret key stays server-side).
		const { $fetch } = useNuxtApp()
		const verification = await $fetch('/api/captcha/verify', {
			method: 'POST',
			body: { token },
		})

		if (verification?.success) {
			recaptchaToken.value = token
			emit('verified', verification)
		} else {
			emit('error', verification?.message || 'reCAPTCHA verification failed')
		}
	} catch (err) {
		emit('error', err?.data?.message || 'reCAPTCHA verification failed')
	} finally {
		isVerifying.value = false
	}
}
</script>
