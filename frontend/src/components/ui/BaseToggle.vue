<template>
  <div class="flex items-center">
    <label class="flex items-center cursor-pointer">
      <div class="relative">
        <input
          type="checkbox"
          class="sr-only"
          :value="modelValue"
          @input="$emit('update:modelValue', $event.target.checked)"
        >
        <div class="w-10 h-6 bg-gray-200 rounded-full shadow-inner"></div>
        <div class="dot absolute w-4 h-4 bg-white rounded-full shadow -left-1 -top-1 transition"
             :class="modelValue ? 'transform translate-x-full bg-blue-500' : ''">
        </div>
      </div>
      <div class="ml-3 text-sm font-medium text-gray-700">
        {{ label }}
      </div>
    </label>
  </div>
</template>

<script>
export default {
  props: {
    modelValue: {
      type: Boolean,
      required: true
    },
    label: {
      type: String,
      default: ''
    }
  },
  emits: ['update:modelValue']
}
</script> 