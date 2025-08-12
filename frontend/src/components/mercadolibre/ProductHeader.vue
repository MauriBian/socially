<template>
  <div class="bg-gray-50 p-4 rounded-lg mb-4">
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-2">
        <i class="fas fa-tag text-blue-500"></i>
        <span class="text-gray-600">Producto de ejemplo:</span>
        <span class="font-medium">{{ title }}</span>
      </div>
      <button 
        @click="$emit('toggle-details')"
        class="text-blue-600 hover:text-blue-800 text-sm flex items-center"
      >
        <i :class="['fas', showDetails ? 'fa-eye-slash' : 'fa-eye', 'mr-1']"></i>
        {{ showDetails ? 'Ocultar detalles' : 'Ver detalles' }}
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProductHeader',
  props: {
    title: {
      type: String,
      required: true
    },
    showDetails: {
      type: Boolean,
      default: false
    }
  }
}
</script>

<style scoped>
.bg-gray-50 {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
</style> 