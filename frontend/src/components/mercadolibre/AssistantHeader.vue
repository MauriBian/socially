<template>
  <div class="mb-8 border-b-2 border-black">
    <div class="px-6 py-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold mb-2">Simulador de Respuestas</h1>
          <p class="text-gray-600">
            Asistente actual: 
            <span v-if="selectedAssistant" class="font-medium text-blue-600">
              {{ assistantName }}
            </span>
            <span v-else class="text-yellow-600">
              No tenés ningún asistente vinculado
            </span>
          </p>
        </div>
        <div v-if="isActive && selectedAssistant" class="flex items-center">
          <span class="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800">
            <div class="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            Asistente Activo
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AssistantHeader',
  props: {
    assistantName: {
      type: String,
      default: ''
    },
    selectedAssistant: {
      type: [String, Boolean],
      default: false
    },
    isActive: {
      type: Boolean,
      default: false
    }
  }
}
</script> 