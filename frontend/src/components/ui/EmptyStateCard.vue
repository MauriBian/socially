<template>
  <div class="flex flex-col items-center bg-white p-8 rounded-lg shadow-lg max-w-md w-full border-2 border-black">
    <!-- Icono ilustrativo -->
    <div class="text-6xl text-black mb-4">
      <i :class="icon"></i>
    </div>

    <!-- Mensaje principal -->
    <h2 class="text-2xl font-bold text-gray-800 mb-3">{{ title }}</h2>
    <p class="text-base text-gray-600 mb-6 text-center">{{ message }}</p>

    <!-- Botón de acción -->
    <BaseButton :variant="buttonVariant" size="md" @click="buttonAction">
      {{ buttonText }}
    </BaseButton>
  </div>
</template>

<script>
import BaseButton from "../ui/BaseButton.vue";

export default {
  components: {
    BaseButton,
  },
  props: {
    icon: String,
    title: String,
    message: String,
    buttonText: String,
    buttonVariant: {
      type: String,
      default: "primary",
    },
    buttonAction: Function,
  },
};
</script>