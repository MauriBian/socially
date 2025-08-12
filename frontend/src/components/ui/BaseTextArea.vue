<template>
    <div class="space-y-1">
      <!-- Etiqueta -->
      <label v-if="label" :for="id" class="block text-sm font-medium text-black mb-2">{{ label }}</label>
      <!-- Textarea -->
      <textarea
        :id="id"
        :rows="rows"
        :value="modelValue"
        :placeholder="placeholder"
        :class="[baseClasses, { 'border-red-500 text-red-500 placeholder-red-400': error }]"
        @input="$emit('update:modelValue', $event.target.value)"
      ></textarea>
      <!-- Mensaje de error -->
      <p v-if="error" class="text-red-500 text-xs italic">{{ errorMessage }}</p>
    </div>
  </template>
  
  <script>
  export default {
    props: {
      modelValue: {
        type: String,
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
      placeholder: {
        type: String,
        default: ''
      },
      rows: {
        type: Number,
        default: 4 // Número de filas inicial
      },
      error: {
        type: Boolean,
        default: false
      },
      errorMessage: {
        type: String,
        default: 'Campo inválido'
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
  };
  </script>
  
  <style scoped>
  /* Sombras para darle mayor profundidad */
  .shadow-sm {
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  }
  </style>
  