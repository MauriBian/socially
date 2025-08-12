<template>
  <button
    :class="[
      baseClasses,
      sizeClasses,
      variantClasses,
      { 'opacity-50 cursor-not-allowed': disabled }
    ]"
    :disabled="disabled"
    @click="onClick"
  >
    <slot />
  </button>
</template>

<script>
export default {
  props: {
    variant: {
      type: String,
      default: 'primary',
      validator(value) {
        return ['primary', 'secondary', 'success', 'warning', 'outline', 'black', 'white'].includes(value);
      }
    },
    size: {
      type: String,
      default: 'md',
      validator(value) {
        return ['sm', 'md', 'lg'].includes(value);
      }
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    baseClasses() {
      return 'font-semibold rounded-xl border-2 transition-all duration-500 ease-in-out focus:outline-none focus:ring focus:ring-offset-2 shadow-md';
    },
    sizeClasses() {
      switch (this.size) {
        case 'sm':
          return 'text-sm px-5 py-1.5';
        case 'lg':
          return 'text-lg px-8 py-3';
        default:
          return 'text-md px-6 py-2';
      }
    },
    variantClasses() {
      switch (this.variant) {
        case 'primary':
          return 'bg-yellow-400 border-black text-black hover:bg-yellow-500 hover:shadow-lg'; // Botón amarillo con bordes negros
        case 'secondary':
          return 'bg-gray-100 border-black text-black hover:bg-gray-300 hover:shadow-lg'; // Botón blanco/gris para secundario
        case 'success':
          return 'bg-green-500 border-black text-white hover:bg-green-600 hover:shadow-lg'; // Botón verde para éxito
        case 'warning':
          return 'bg-red-500 border-black text-white hover:bg-red-600 hover:shadow-lg'; // Botón rojo para advertencias
        case 'light-blue':
          return 'bg-lightBlue-500 border-black text-white hover:bg-lightBlue-600 hover:shadow-lg'; // Botón azul claro para advertencias
        case 'teal': 
          return 'bg-teal-300 border-black text-black hover:bg-teal-500 hover:shadow-lg'; // Botón verde claro para advertencias
        case 'purple':
          return 'bg-purple-300 border-black text-black hover:bg-purple-500 hover:shadow-lg'; // Botón rosa para advertencias
        case 'white':
          return 'bg-white border-black text-black hover:bg-grey-500 hover:shadow-lg'; // Botón rosa para advertencias
        case 'black':
          return 'bg-black border-black text-white hover:opacity-80 hover:shadow-lg'; // Botón rosa para advertencias
        case 'outline':
          return 'bg-transparent border-black text-black hover:bg-yellow-400 hover:text-black'; // Botón transparente con bordes negros
        default:
          return 'bg-yellow-400 border-black text-black hover:bg-yellow-500 hover:shadow-lg';
      }
    }
  },
  methods: {
    onClick(event) {
      if (!this.disabled) {
        this.$emit('click', event);
      }
    }
  }
}
</script>

<style scoped>
/* Sombras suaves */
.shadow-md {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
.shadow-lg {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}
</style>
