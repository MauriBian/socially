<template>
  <div class="space-y-1">
    <label v-if="label" :for="id" class="block text-sm font-medium text-black mb-2">{{ label }}</label>
    <input
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :class="[
        baseClasses,
        customClasses,
        { 'border-red-500 text-red-500 placeholder-red-400': error, 'opacity-50 bg-gray-300 cursor-not-allowed': disabled }
      ]"
      :disabled="disabled"
      @input="$emit('update:modelValue', $event.target.value)"
    />
    <p v-if="error" class="text-red-500 text-xs italic">{{ errorMessage }}</p>
  </div>
</template>

<script>
export default {
  props: {
    modelValue: {
      type: [String, Number],
      default: ''
    },
    label: {
      type: String,
      default: null
    },
    id: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'text'
    },
    placeholder: {
      type: String,
      default: ''
    },
    error: {
      type: Boolean,
      default: false
    },
    errorMessage: {
      type: String,
      default: 'Campo inválido'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    customClasses: {
      type: String,
      default: ''
    }
  },
  computed: {
    baseClasses() {
      return `
        appearance-none block w-full px-4 py-2 border-2 rounded-lg shadow-sm 
        bg-white text-black border-black placeholder-gray-500 
        focus:outline-none focus:ring-2 focus:ring-black focus:border-black 
        transition duration-300 ease-in-out
      `;
    }
  }
}
</script>

<style scoped>
/* Estilo de sombra adicional */
.shadow-md {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
</style>
