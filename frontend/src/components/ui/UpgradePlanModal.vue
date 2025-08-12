<template>
  <div
    v-if="visible"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div class="bg-white p-10 rounded-lg shadow-lg w-full max-w-lg text-center border-4 border-black">
      <h2 class="text-3xl font-extrabold text-black mb-6">
        🚀 ¡{{ title }}! 
      </h2>
      <p class="text-lg text-gray-800 mb-8">
        {{ description }}
      </p>
      <div class="flex gap-4 justify-center mb-6">
        <BaseButton
          variant="primary"
          size="md"
          @click="goToPlans"
        >
          Ver planes disponibles
        </BaseButton>
      </div>
      <button
        class="text-sm font-medium text-gray-600 hover:text-black underline"
        @click="$emit('close')"
      >
        Volver a mis asistentes
      </button>
    </div>
  </div>
</template>

<script>
import BaseButton from "@/components/ui/BaseButton.vue";
import router from "@/router";

export default {
  name: 'UpgradePlanModal',
  components: {
    BaseButton,
  },
  props: {
    visible: {
      type: Boolean,
      required: true,
    },
    title: {
      type: String,
      default: 'Alcanzaste el límite'
    },
    description: {
      type: String,
      default: 'Has alcanzado el límite de asistentes disponibles. Mejora tu plan para crear más asistentes y acceder a más beneficios.'
    }
  },
  methods: {
    goToPlans() {
      router.push({ path: "/plans" });
    },
  },
  emits: ['close']
};
</script>

<style scoped>
.fixed {
  z-index: 1000;
}
</style> 