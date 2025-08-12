<template>
  <div>
    <h3 class="font-semibold mb-2">Preguntas frecuentes sobre el producto</h3>
    <div class="flex flex-wrap gap-2 mb-4">
      <button
        v-for="(tag, index) in tags"
        :key="index"
        class="bg-blue-100 text-blue-600 px-4 py-2 rounded hover:bg-blue-200 transition-colors"
        @click="$emit('select-tag', tag)"
      >
        {{ tag }}
      </button>
    </div>
    
    <div class="flex items-center gap-4">
      <div class="flex-1 relative">
        <input
          v-model="inputQuestion"
          type="text"
          class="w-full border border-gray-300 rounded px-4 py-2 focus:ring focus:ring-blue-300"
          placeholder="Escribí tu pregunta..."
          ref="questionInput"
          @keyup.enter="submitQuestion"
          :disabled="disabled || loading"
        />
        <p v-if="error" class="absolute -bottom-6 left-0 text-red-500 text-sm">
          {{ error }}
        </p>
      </div>
      <button 
        @click="submitQuestion" 
        class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
        :disabled="disabled || loading"
      >
        <span v-if="loading">Procesando...</span>
        <span v-else>Preguntar</span>
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'QuestionInput',
  props: {
    tags: {
      type: Array,
      default: () => []
    },
    error: {
      type: String,
      default: null
    },
    disabled: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      inputQuestion: this.value
    }
  },
  watch: {
    value(newVal) {
      this.inputQuestion = newVal;
    },
    inputQuestion(newVal) {
      this.$emit('input', newVal);
    }
  },
  methods: {
    submitQuestion() {
      if (!this.inputQuestion.trim()) return;
      this.$emit('submit', this.inputQuestion);
    },
    focus() {
      this.$refs.questionInput.focus();
    }
  }
}
</script>

<style scoped>
.transition-colors {
  transition: all 0.2s ease-in-out;
}

button:active {
  transform: scale(0.98);
}
</style> 