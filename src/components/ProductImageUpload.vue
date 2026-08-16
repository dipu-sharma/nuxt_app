<script setup lang="ts">
import { ref, watch } from 'vue'
import { useApi } from '@/composables/useApi'
import { toast } from 'vue3-toastify'

const props = defineProps<{ 
  productId: string | number,
  existingImages?: any[]
}>()
const emit = defineEmits(['uploaded', 'deleted'])
const api = useApi()

const isUploading = ref(false)
const deletingId = ref<string | number | null>(null)
const deleteDialog = ref(false)
const deletingImage = ref<any>(null)

// Normalize incoming images to our local state array
const localImages = ref<any[]>(props.existingImages ? [...props.existingImages] : [])

watch(() => props.existingImages, (newVal) => {
  localImages.value = newVal ? [...newVal] : []
}, { deep: true })

const handleFileUpload = async (event: Event) => {
  if (localImages.value.length >= 5) {
    toast.error('Maximum of 5 images allowed per product')
    return
  }

  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return

  const file = input.files[0]
  const formData = new FormData()
  formData.append('file', file)

  isUploading.value = true
  try {
    const response = await api(`/api/business/products/${props.productId}/images`, {
      method: 'POST',
      body: formData,
    })

    const newImage = (response as any).data
    localImages.value.push(newImage)
    toast.success('Image uploaded successfully!')
    emit('uploaded', newImage)
    
    // Reset file input
    input.value = ''
  } catch (error: any) {
    console.error('Upload failed:', error)
    if (error?.response?.status === 400 && error?.response?._data?.message) {
      toast.error(error.response._data.message)
    } else {
      toast.error('Image upload failed')
    }
  } finally {
    isUploading.value = false
  }
}

const deleteImage = (image: any) => {
  const imageId = image.image_id || image.id
  if (!imageId) {
    // If it doesn't have an ID for some reason, just remove from UI
    localImages.value = localImages.value.filter(img => img !== image)
    return
  }

  deletingImage.value = image
  deleteDialog.value = true
}

const handleDeleteImage = async () => {
  const image = deletingImage.value
  if (!image) return
  const imageId = image.image_id || image.id

  deletingId.value = imageId
  try {
    await api(`/api/business/products/${props.productId}/images/${imageId}`, {
      method: 'DELETE'
    })
    toast.success('Image deleted successfully!')
    localImages.value = localImages.value.filter(img => (img.image_id || img.id) !== imageId)
    deleteDialog.value = false
    emit('deleted', imageId)
  } catch (error) {
    console.error('Delete failed:', error)
    toast.error('Failed to delete image.')
  } finally {
    deletingId.value = null
  }
}
</script>

<template>
  <div class="upload-container p-4 rounded-xl mt-4" style="border: 1px dashed rgb(var(--color-border)); background-color: rgb(var(--color-background))">
    <div class="flex justify-between items-center mb-2">
      <label class="block text-sm font-medium">Product Images ({{ localImages.length }}/5)</label>
    </div>
    
    <div class="flex items-center gap-4 mb-4">
      <input 
        type="file" 
        accept="image/png, image/jpeg, image/webp" 
        @change="handleFileUpload"
        :disabled="isUploading || localImages.length >= 5"
        class="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-opacity-90 transition-opacity"
        :class="{ 'opacity-50 cursor-not-allowed': localImages.length >= 5 }"
      />
      <div v-if="isUploading" class="text-sm opacity-60">Uploading...</div>
    </div>
    
    <!-- Image Gallery -->
    <div v-if="localImages.length > 0" class="flex flex-wrap gap-4 mt-4">
      <div v-for="(img, idx) in localImages" :key="img.image_id || img.id || idx" class="relative inline-block group">
        <img :src="img.url || img.image_url" alt="Product image" class="w-24 h-24 object-cover rounded-lg shadow-sm border border-border" :class="{ 'opacity-50': deletingId === (img.image_id || img.id) }" style="border-color: rgb(var(--color-border))" />
        
        <!-- Primary Badge -->
        <span v-if="img.is_primary" class="absolute bottom-1 left-1 bg-primary text-white text-[9px] px-1.5 py-0.5 rounded font-bold tracking-wider shadow-sm pointer-events-none">PRIMARY</span>
        
        <button 
          v-if="deletingId !== (img.image_id || img.id)"
          @click.prevent="deleteImage(img)" 
          class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 transition-colors z-10 w-6 h-6 flex items-center justify-center"
          title="Delete image"
        >
          <span class="text-xs font-bold leading-none">&times;</span>
        </button>
        <div v-if="deletingId === (img.image_id || img.id)" class="absolute inset-0 flex items-center justify-center">
          <span class="text-[10px] font-bold bg-white/80 px-2 py-1 rounded">Deleting...</span>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Dialog -->
    <SharedConfirmDialog
      v-model="deleteDialog"
      title="Delete Image"
      message="Are you sure you want to delete this image?"
      @confirm="handleDeleteImage"
    />
  </div>
</template>

<style scoped>
.bg-primary {
  background-color: rgb(var(--color-primary));
}
.text-primary {
  color: rgb(var(--color-primary));
}
</style>
