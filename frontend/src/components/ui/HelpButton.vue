<template>
    <div class="relative inline-block">
      <!-- Botón de ayuda -->
      <button 
        @click="toggleHelp"
        :class="[
          'flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold focus:outline-none',
          variantClasses[variant]
        ]"
        aria-label="Mostrar ayuda"
      >
        ?
      </button>
  
      <!-- Cuadro emergente con texto explicativo -->
      <div 
        v-if="showHelp"
        class="absolute z-50 mt-2 p-4 rounded-md shadow-lg w-80"
        :class="[
          'text-sm',
          backgroundClasses[variant],
          borderClasses[variant],
          textColorClasses[variant]
        ]"
      >
        <p v-html="message"></p>
        <button 
          @click="toggleHelp"
          class="mt-3 text-sm font-semibold hover:underline focus:outline-none"
          :class="textColorClasses[variant]"
        >
          Cerrar
        </button>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    props: {
      message: {
        type: String,
        required: true,
      },
      variant: {
        type: String,
        default: 'info', // Valores posibles: 'info', 'success', 'warning', 'error'
        validator: (value) => ['info', 'success', 'warning', 'error'].includes(value),
      },
    },
    data() {
      return {
        showHelp: false,
      };
    },
    methods: {
      toggleHelp() {
        this.showHelp = !this.showHelp;
      },
    },
    computed: {
      variantClasses() {
        return {
          info: 'bg-blue-400 text-white hover:bg-blue-500',
          success: 'bg-green-400 text-white hover:bg-green-500',
          warning: 'bg-yellow-400 text-black hover:bg-yellow-500',
          error: 'bg-red-400 text-white hover:bg-red-500',
        };
      },
      backgroundClasses() {
        return {
          info: 'bg-blue-50',
          success: 'bg-green-50',
          warning: 'bg-yellow-50',
          error: 'bg-red-50',
        };
      },
      borderClasses() {
        return {
          info: 'border-l-4 border-blue-400',
          success: 'border-l-4 border-green-400',
          warning: 'border-l-4 border-yellow-400',
          error: 'border-l-4 border-red-400',
        };
      },
      textColorClasses() {
        return {
          info: 'text-blue-700',
          success: 'text-green-700',
          warning: 'text-yellow-700',
          error: 'text-red-700',
        };
      },
    },
  };
  </script>
  
  <style scoped>
  /* Opcional: Ajusta el estilo o animaciones si es necesario */
  </style>
  