<template>
  <div 
    v-if="visible" 
    class="fixed inset-0 flex items-center justify-center bg-black/50 z-50"
  >
    <div class="bg-white p-8 rounded-lg shadow-lg w-96 text-center">
      <h2 class="text-2xl font-bold mb-4">{{ title }}</h2>
      <p v-if="message" class="text-gray-600 mb-6">
        {{ message }} 
        <strong v-if="highlight">{{ highlight }}</strong>
      </p>
      <div class="flex justify-center space-x-4">
        <BaseButton variant="secondary" size="md" @click="onCancel">Cancelar</BaseButton>
        <BaseButton variant="warning" size="md" @click="onConfirm">Eliminar</BaseButton>
      </div>
    </div>
  </div>
</template>


<script>
import BaseButton from "@/components/ui/BaseButton.vue";

export default {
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
      required: true,
    },
    message: {
      type: String,
      required: false,
    },
    highlight: {
      type: String,
      required: false, // Para texto importante dentro del mensaje (como un nombre).
    },
    onCancel: {
      type: Function,
      required: true,
    },
    onConfirm: {
      type: Function,
      required: true,
    },
  },
};
</script>

<style scoped>
/* Fondo del modal */
.fixed {
  position: fixed;
  top: 0;
  left: 5%;
  width: 100%;
  height: 100%;
}

/* Fondo oscuro */
.bg-opacity-50 {
  background-color: rgba(0, 0, 0, 0.5);
}

.bg-overlay {
  background-color: rgba(0, 0, 0, 0.5); /* Color negro con 50% de opacidad */
}


/* Contenido del modal */
.w-96 {
  width: 24rem; /* 384px */
}
</style>
