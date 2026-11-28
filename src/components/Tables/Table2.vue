<template>
	<div class="w-full">
		<!-- Search Bar -->
		<div class="flex gap-6 justify-between mb-6">
			<p class="text-2xl font-bold"></p>
			<input
				v-model="search"
				type="text"
				placeholder="Single Search"
				class="w-64 rounded-full shadow-md focus:ring-blue-500 focus:border-blue-500 px-4 py-2"
				style="background-color: rgb(var(--color-card)); color: rgb(var(--color-text)); border: 1px solid rgb(var(--color-border))"
			/>
		</div>

		<v-data-table
			item-key="index"
			:headers="headers"
			:items="items"
			v-model:page="internalPage"
			v-model:items-per-page="internalItemsPerPage"
			:items-length="item_total"
			item-value="id"
			:loading="loading"
			class="!rounded-lg"
			v-model:search="search"
			:header-props="{ class: 'bg-teal-400' }"
		>
			<template v-for="(_, slot) in $slots" #[slot]="scope">
				<slot :name="slot" v-bind="scope" />
			</template>

			<!-- Custom Header for Stock -->
			<template v-if="!$slots['header.stock']" v-slot:header.stock>
				<div class="text-end">Stock</div>
			</template>

			<!-- Custom Item Template for Image -->
			<template v-if="!$slots['item.image']" v-slot:item.image="{ item }">
				<v-card class="my-2" elevation="2" rounded>
					<v-img
						:src="`https://cdn.vuetifyjs.com/docs/images/graphics/gpus/${item.image}`"
						height="64"
						cover
					></v-img>
				</v-card>
			</template>

			<!-- Custom Item Template for Actions -->
			<template v-if="!$slots['item.actions']" v-slot:item.actions="{ item }">
				<div class="flex justify-between gap-2">
					<v-btn
						icon
						@click="editItem(item)"
						class="bg-orange-500 rounded-full p-3 hover:bg-green-500 shadow-lg"
					>
						<v-icon>mdi-pencil</v-icon>
					</v-btn>
					<v-btn
						icon
						@click="deleteItem(item)"
						class="bg-red-700 rounded-full p-3 hover:bg-green-500 shadow-lg"
					>
						<v-icon>mdi-delete</v-icon>
					</v-btn>
				</div>
			</template>
		</v-data-table>

		<!-- Pagination Control -->
		<v-pagination v-if="totalPages > 1" v-model="internalPage" :length="totalPages" :total-visible="5"></v-pagination>
	</div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { useThemeStore } from '~/stores/themeStore'

const themeStore = useThemeStore()

const props = defineProps({
	headers: { type: Array, required: true },
	items: { type: Array, required: true },
	page: { type: Number, default: 1 },
	itemsPerPage: { type: Number, default: 10 },
	item_total: { type: Number, default: 0 },
	loading: { type: Boolean, default: false },
})

const emit = defineEmits(['page_change', 'item_per_page', 'reload:table', 'update', 'delete', 'search'])

const internalPage = ref(props.page || 1)
const internalItemsPerPage = ref(props.itemsPerPage || 10)
const search = ref('')

// Sync internal state with props
watch(() => props.page, (newVal) => {
	if (newVal !== undefined) internalPage.value = newVal
})

watch(() => props.itemsPerPage, (newVal) => {
	if (newVal !== undefined) internalItemsPerPage.value = newVal
})

const debounce = (func, delay) => {
	let timeout
	return (...args) => {
		clearTimeout(timeout)
		timeout = setTimeout(() => {
			func(...args)
		}, delay)
	}
}

const debouncedSearch = debounce((value) => {
	emit('search', value)
}, 300)

watch(search, (newValue) => {
	debouncedSearch(newValue)
})

watch(internalPage, (newPage) => {
	emit('page_change', newPage)
})

watch(internalItemsPerPage, (newItemsPerPage) => {
	emit('item_per_page', newItemsPerPage)
})

const editItem = (item = {}) => {
	emit('update', item)
}

const deleteItem = (item) => {
	emit('delete', item)
}

const totalPages = computed(() => {
	const total = props.item_total || 0
	const perPage = internalItemsPerPage.value || 10
	return Math.ceil(total / perPage)
})
</script>

<style scoped></style>
