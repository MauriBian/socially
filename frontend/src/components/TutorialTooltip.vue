<template>
  <div class="tutorial-tooltip tooltip-bottom">
    <div class="flex justify-between items-start mb-2">
      <span class="font-bold">Paso {{ step }} de {{ total }}</span>
      <button @click="$emit('close')" class="text-gray-500 hover:text-gray-700">
        <i class="bx bx-x"></i>
      </button>
    </div>
    <p>{{ message }}</p>
    <div class="flex justify-between mt-4">
      <button v-if="step > 1"
              @click="$emit('prev')"
              class="text-blue-600 hover:text-blue-800">
        <i class="bx bx-left-arrow-alt mr-1"></i>
        Anterior
      </button>
      <button v-if="step < total"
              @click="$emit('next')"
              class="text-blue-600 hover:text-blue-800 ml-auto">
        Siguiente
        <i class="bx bx-right-arrow-alt ml-1"></i>
      </button>
      <button v-else
              @click="$emit('close')"
              class="text-blue-600 hover:text-blue-800 ml-auto">
        Finalizar
        <i class="bx bx-check ml-1"></i>
      </button>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    step: {
      type: [String, Number],
      required: true
    },
    total: {
      type: [String, Number],
      required: true
    },
    message: {
      type: String,
      required: true
    }
  }
}
</script>

<style scoped>
.tutorial-tooltip {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 300px;
  background: white;
  border: 2px solid #3B82F6;
  border-radius: 0.75rem;
  padding: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  z-index: 30;
}

.tooltip-bottom {
  top: calc(100% + 20px);
}

.tutorial-tooltip::before {
  content: '';
  position: absolute;
  top: -8px;
  left: 50%;
  width: 16px;
  height: 16px;
  background: white;
  border: 2px solid #3B82F6;
  transform: translateX(-50%) rotate(45deg);
  border-bottom: none;
  border-right: none;
}

/* Asegurar que el tooltip siempre esté visible */
@media (max-width: 768px) {
  .tutorial-tooltip {
    width: 90vw;
    max-width: 300px;
  }
}
</style> 