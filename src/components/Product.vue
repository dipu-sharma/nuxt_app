<template>
  <div ref="containerRef" class="w-full pb-16" :style="virtualContainerStyle">
    <div
      ref="gridRef"
      class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-x-6 gap-y-16"
    >
      <ProductCard
        v-for="product in visibleItems"
        :key="product.product_id || product.id"
        :product="product"
        @click="getDetails(String(product.product_id))"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useVirtualGrid } from '~/composables/useVirtualGrid'
import ProductCard from '~/components/ProductCard.vue'

const router = useRouter()

const props = defineProps({
  products: {
    type: Array,
    required: false,
    default: () => [],
  },
})

const {
  containerRef,
  gridRef,
  visibleItems,
  virtualContainerStyle,
} = useVirtualGrid(computed(() => props.products), {
  estimateRowHeight: 460,
  bufferRows: 2,
  minItemsForVirtual: 12,
})

const getDetails = (productId) => {
  router.push(`/products/${productId}`)
}
</script>
