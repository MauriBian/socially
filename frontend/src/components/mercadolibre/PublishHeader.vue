<template>
  <div class="mb-8 border-b-2 border-black pb-4">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-black">Publicá tus Productos</h1>
        <p class="mt-2 text-gray-600">Generá descripciones y detalles para MercadoLibre con IA</p>
      </div>
      
      <!-- Información del asistente (condensada) -->
      <div v-if="selectedAssistant && !isLoading" class="flex items-center gap-2 bg-blue-50 rounded-lg p-2 border border-blue-200">
        <i class="bx bx-bot text-blue-600 text-xl"></i>
        <div>
          <span class="text-sm font-medium text-blue-800">Asistente: </span>
          <span class="text-sm text-blue-700">{{ selectedAssistant.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PublishHeader',
  props: {
    selectedAssistant: {
      type: Object,
      default: null
    },
    isLoading: {
      type: Boolean,
      default: false
    }
  }
}
</script>

<style scoped>
/* Si necesitas estilos adicionales específicos para este componente */
</style> 