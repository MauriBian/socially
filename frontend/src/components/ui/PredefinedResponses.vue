<template>
  <div class="mb-8">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold">{{ title }}</h2>
      <BaseButton
        variant="outline"
        size="sm"
        @click="addResponse"
      >
        {{ addButtonText }}
      </BaseButton>
    </div>
    <div class="space-y-4">
      <div 
        v-for="(item, index) in responses" 
        :key="index"
        class="border-2 border-black rounded-lg p-4 transition-all duration-200 hover:shadow-md"
      >
        <div class="flex justify-between mb-2">
          <h3 class="font-medium">{{ responseTitle }} #{{ index + 1 }}</h3>
          <button 
            @click="removeResponse(index)"
            class="text-red-500 hover:text-red-700 transition-colors duration-200"
          >
            {{ removeButtonText }}
          </button>
        </div>
        <BaseInput
          :label="keywordLabel"
          v-model="item.keyword"
          :placeholder="keywordPlaceholder"
        />
        <BaseTextArea
          class="mt-2"
          :label="responseLabel"
          v-model="item.response"
          :placeholder="responsePlaceholder"
        />
      </div>
    </div>
  </div>
</template>

<script>
import BaseInput from './BaseInput.vue'
import BaseButton from './BaseButton.vue'
import BaseTextArea from './BaseTextArea.vue'

export default {
  name: 'PredefinedResponses',
  components: {
    BaseInput,
    BaseButton,
    BaseTextArea
  },
  props: {
    modelValue: {
      type: Array,
      required: true
    },
    title: {
      type: String,
      default: 'Respuestas Predefinidas'
    },
    addButtonText: {
      type: String,
      default: 'Agregar +'
    },
    removeButtonText: {
      type: String,
      default: 'Eliminar'
    },
    responseTitle: {
      type: String,
      default: 'Instrucción'
    },
    keywordLabel: {
      type: String,
      default: 'Palabra clave'
    },
    keywordPlaceholder: {
      type: String,
      default: 'Ej: stock, precio, envío'
    },
    responseLabel: {
      type: String,
      default: 'Respuesta'
    },
    responsePlaceholder: {
      type: String,
      default: 'Respuesta para esta palabra clave'
    }
  },
  computed: {
    responses: {
      get() {
        return this.modelValue
      },
      set(value) {
        this.$emit('update:modelValue', value)
      }
    }
  },
  methods: {
    addResponse() {
      const newResponses = [...this.responses, { keyword: '', response: '' }]
      this.$emit('update:modelValue', newResponses)
    },
    removeResponse(index) {
      const newResponses = this.responses.filter((_, i) => i !== index)
      this.$emit('update:modelValue', newResponses)
    }
  }
}
</script> 