<template>
  <button
    type="button"
    :class="[
      'relative inline-flex h-6 w-11 items-center rounded-full',
      modelValue ? 'bg-blue-600' : 'bg-gray-200',
      disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
    ]"
    :disabled="disabled"
    @click="toggle"
    role="switch"
    :aria-checked="modelValue"
  >
    <span class="sr-only">{{ label }}</span>
    <span
      :class="[
        'inline-block h-4 w-4 transform rounded-full bg-white transition',
        modelValue ? 'translate-x-6' : 'translate-x-1'
      ]"
    ></span>
  </button>
</template>

<script>
export default {
  name: 'BaseSwitch',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    label: {
      type: String,
      default: 'Toggle'
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    toggle() {
      if (!this.disabled) {
        this.$emit('update:modelValue', !this.modelValue);
        this.$emit('change', !this.modelValue);
      }
    }
  }
}
</script>

<style scoped>
/* Transición suave para el switch */
.transition {
  transition-property: transform, background-color;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 200ms;
}

/* Efecto hover */
button:not(:disabled):hover {
  opacity: 0.9;
}

/* Efecto focus */
button:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.5);
}
</style> 