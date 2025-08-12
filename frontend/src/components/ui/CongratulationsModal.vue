<template>
  <div
    v-if="visible"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
  >
    <div class="bg-white p-10 rounded-lg shadow-lg w-full max-w-lg text-center border-4 border-black">
      <h2 class="text-3xl font-extrabold text-black mb-6">
        🎉 ¡Felicidades! 🎉
      </h2>
      <p class="text-lg text-gray-800 mb-8">
        Ya tienes tu nuevo asistente. ¿En qué podemos ayudarte?
      </p>
      <div class="flex gap-4 justify-center mb-6">
        <BaseButton
          variant="primary"
          size="md"
          @click="publishToMarketplace"
        >
          Publicar en MercadoLibre
        </BaseButton>
      </div>
      <button
        class="text-sm font-medium text-gray-600 hover:text-black underline"
        @click="assistants"
      >
        Ver mis asistentes
      </button>
    </div>
  </div>
</template>

<script>
import BaseButton from "@/components/ui/BaseButton.vue";
import router from "@/router";

export default {
  components: {
    BaseButton,
  },
  props: {
    visible: {
      type: Boolean,
      required: true,
    },
  },
  methods: {
    publishToMarketplace() {
      router.push({ path: "/mercadolibre" });
    },
    assistants() {
      router.push({ path: "/assistant" });
    },
  },
};
</script>

<style scoped>
.fixed {
  z-index: 1000;
}
</style> 