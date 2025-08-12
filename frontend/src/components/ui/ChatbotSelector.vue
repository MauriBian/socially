<template>
  <div class="border-2 border-black rounded-lg p-4">
    <h2 class="text-lg font-semibold mb-4">{{ title }}</h2>
    
    <!-- Estado sin asistentes -->
    <div v-if="bots.length === 0" class="text-center py-6 px-4">
      <div class="mb-4">
        <span class="text-4xl">🤖</span>
        <h3 class="text-lg font-medium mt-2">No ténes ningún asistente creado</h3>
        <p class="text-gray-600 text-sm mt-2 mb-4">
          Para comenzar a usar MercadoLibre, necesitás crear un asistente que responderá tus preguntas
        </p>
      </div>
      <BaseButton
        variant="primary"
        size="md"
        @click="$router.push('/assistant/personality')"
      >
        Crear mi primer asistente →
      </BaseButton>
    </div>

    <!-- Selector cuando hay asistentes -->
    <div v-else class="space-y-4">
      <div class="relative">
        <select 
          v-model="tempSelectedValue" 
          class="w-full p-2 border-2 border-black rounded-lg bg-white appearance-none cursor-pointer"
          :disabled="disabled || confirmed"
        >
          <option value="">{{ placeholder }}</option>
          <option 
            v-for="bot in bots" 
            :key="bot.id" 
            :value="bot.id"
          >
            {{ bot.name }}
          </option>
        </select>
        <!-- Flecha personalizada -->
        <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
          </svg>
        </div>
      </div>

      <!-- Botones de acción -->
      <div class="flex justify-end space-x-3">
        <BaseButton
          v-if="confirmed"
          variant="outline"
          size="sm"
          @click="handleEdit"
        >
          Cambiar asistente
        </BaseButton>
        <BaseButton
          v-else
          variant="primary"
          size="sm"
          :disabled="!tempSelectedValue"
          @click="handleConfirm"
        >
          Confirmar asistente
        </BaseButton>
      </div>

      <p v-if="helperText" class="mt-2 text-sm text-gray-600">
        {{ helperText }}
      </p>
    </div>
  </div>
</template>

<script>
import BaseButton from './BaseButton.vue'

export default {
  name: 'ChatbotSelector',
  components: {
    BaseButton
  },
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    bots: {
      type: Array,
      default: () => []
    },
    title: {
      type: String,
      default: 'Seleccionar Asistente'
    },
    placeholder: {
      type: String,
      default: 'Selecciona un asistente'
    },
    helperText: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      tempSelectedValue: '',
      confirmed: false
    }
  },
  watch: {
    modelValue: {
      immediate: true,
      handler(newValue) {
        this.tempSelectedValue = newValue || '';
        this.confirmed = !!newValue;
      }
    }
  },
  methods: {
    async handleConfirm() {
      try {
        await this.$store.dispatch('channel/setMercadoLibreAssistant', this.tempSelectedValue);
        this.confirmed = true;
        this.$emit('update:modelValue', this.tempSelectedValue);
        this.$emit('confirmed', this.tempSelectedValue);
      } catch (error) {
        console.error('Error al configurar el asistente:', error);
        // Aquí podrías mostrar un mensaje de error al usuario
      }
    },
    handleEdit() {
      this.confirmed = false;
      this.tempSelectedValue = '';
      this.$emit('update:modelValue', '');
      this.$emit('edit');
    }
  }
}
</script>

<style scoped>
.border-2 {
  transition: all 0.3s ease;
}

.border-2:hover:not(:disabled) {
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* Animación para el botón */
.btn-primary {
  transition: all 0.2s ease;
}

.btn-primary:hover {
  transform: translateY(-1px);
}
</style> 