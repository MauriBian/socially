<template>
  <div class="space-y-1">
    <!-- Label -->
    <label v-if="label" class="block text-sm font-medium text-gray-700">
      {{ label }}
      <span v-if="required" class="text-red-500">*</span>
    </label>

    <!-- Select container -->
    <div class="relative">
      <select
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
        class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        :class="{
          'border-red-300': error,
          'pr-10': clearable && modelValue,
          'disabled:bg-gray-100': disabled
        }"
        :disabled="disabled"
      >
        <!-- Placeholder option -->
        <option v-if="placeholder" value="" disabled selected>
          {{ placeholder }}
        </option>

        <!-- Options from props -->
        <option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>

      <!-- Error icon -->
      <div
        v-if="error"
        class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none"
      >
        <i class="bx bx-error text-red-500"></i>
      </div>

      <!-- Clear button -->
      <button
        v-if="clearable && modelValue"
        type="button"
        @click="$emit('update:modelValue', '')"
        class="absolute inset-y-0 right-0 flex items-center pr-2"
      >
        <i class="bx bx-x text-gray-400 hover:text-gray-600"></i>
      </button>
    </div>

    <!-- Error message -->
    <p v-if="error" class="text-red-600 text-xs mt-1">
      {{ error }}
    </p>

    <!-- Help text -->
    <p v-if="helpText" class="text-gray-500 text-xs mt-1">
      {{ helpText }}
    </p>
  </div>
</template>

<script>
export default {
  name: 'BaseSelect',
  props: {
    modelValue: {
      type: [String, Number],
      default: ''
    },
    label: {
      type: String,
      default: ''
    },
    options: {
      type: Array,
      required: true,
      validator: (options) => {
        return options.every(option => 
          'value' in option && 
          'label' in option
        );
      }
    },
    placeholder: {
      type: String,
      default: 'Seleccionar...'
    },
    error: {
      type: String,
      default: ''
    },
    helpText: {
      type: String,
      default: ''
    },
    required: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue']
}
</script>

<style scoped>
select {
  appearance: none;
  background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}

select:disabled {
  background-color: #F3F4F6;
  cursor: not-allowed;
}

/* Estilo para cuando el select es clearable */
select.clearable {
  padding-right: 3rem;
}
</style> 