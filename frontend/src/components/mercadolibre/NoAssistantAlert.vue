<template>
  <div class="mb-8">
    <div class="bg-red-50 border-2 border-red-400 rounded-lg p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-start">
          <div class="flex-shrink-0 pt-1">
            <i class="bx bx-error-circle text-red-600 text-2xl"></i>
          </div>
          <div class="ml-3">
            <h3 class="font-bold text-lg text-red-800">
              No tenés ningún asistente configurado
            </h3>
            <p class="mt-1 text-red-700">
              Para poder generar productos automáticamente con IA, necesitás configurar un asistente primero.
            </p>
          </div>
        </div>
        
        <BaseButton 
          variant="danger" 
          size="md"
          @click="$emit('configure')"
          class="flex-shrink-0 ml-4"
        >
          <i class="bx bx-cog mr-2"></i>
          Configurar asistente
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script>
import BaseButton from '@/components/ui/BaseButton.vue'

export default {
  name: 'NoAssistantAlert',
  components: {
    BaseButton
  }
}
</script>

<style scoped>
/* Si necesitas estilos adicionales específicos para este componente */
</style> 