<template>
  <div class="relative inline-block">
    <input
      type="checkbox"
      :checked="checked"
      @change="$emit('update:checked', $event.target.checked)"
      :disabled="disabled"
      class="absolute opacity-0 h-0 w-0"
      :id="id"
    />
    <label
      :for="id"
      class="inline-flex items-center justify-center cursor-pointer"
      :class="{ 'cursor-not-allowed opacity-50': disabled }"
    >
      <span
        class="w-5 h-5 border-2 border-black rounded flex items-center justify-center transition-colors"
        :class="{
          'bg-blue-500 border-blue-500': checked && !disabled,
          'bg-gray-200': disabled && checked,
          'bg-white': !checked
        }"
      >
        <svg
          v-if="checked"
          class="w-3 h-3 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="3"
            d="M5 13l4 4L19 7"
          ></path>
        </svg>
      </span>
    </label>
  </div>
</template>

<script>
export default {
  name: 'BaseCheckbox',
  props: {
    checked: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    id: {
      type: String,
      default() {
        return `checkbox-${Math.random().toString(36).substring(2, 9)}`;
      }
    }
  }
}
</script>

<style scoped>
input:focus + label span {
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
}
</style> 