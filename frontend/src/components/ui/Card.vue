<template>
  <div 
    class="relative flex flex-col items-center justify-center bg-white p-8 rounded-lg shadow-lg max-w-md w-full border-2 border-black transition-transform transform hover:scale-105 hover:shadow-2xl cursor-pointer"
    :class="{ 'opacity-50 pointer-events-none': disabled }"
    :style="{ 
      borderTop: '8px solid ' + assistantColor
    }"
    @click="cardAction && !disabled ? cardAction() : null"
  >
    <!-- Botón de eliminación (tachito) -->
    <button v-if="deleteAction && !disabled"
      class="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
      @click.stop="deleteAction"
      aria-label="Eliminar"
    >
      <i class="bx bx-trash text-xl"></i>
    </button>

    <!-- Etiqueta de MercadoLibre (ahora a la izquierda) -->
    <div 
      v-if="isLinkedToMercadoLibre" 
      class="absolute -top-3 -left-3 flex items-center"
    >
      <div class="ml-badge text-xs font-medium px-2 py-1 rounded-full shadow-md flex items-center gap-1">
        <i class='bx bxs-shopping-bag'></i>
        <span>MercadoLibre</span>
      </div>
    </div>

    <!-- Cinta Beta -->
    <div v-if="isBeta" class="ribbon-container">
      <div class="ribbon">
        <i class='bx bx-flask mr-1'></i>
        <span>Beta</span>
      </div>
    </div>

    <!-- Icono ilustrativo -->
    <div class="text-6xl text-black mb-4" :class="{ 'opacity-50': disabled }">
      <i :class="icon"></i>
    </div>

    <!-- Título y descripción -->
    <h2 class="text-2xl font-bold text-gray-800 mb-3 text-center" :class="{ 'opacity-50': disabled }">{{ title }}</h2>
    <p v-if="message" class="text-base text-gray-600 mb-4 truncate text-center" :class="{ 'opacity-50': disabled }">{{ message }}</p>
    <p v-if="staticMessage" class="text-base text-gray-600 mb-4 text-center" :class="{ 'opacity-50': disabled }">{{ staticMessage }}</p>

    <!-- Listado de información -->
    <div v-if="infoItems && infoItems.brand" class="w-full mb-4">
      <ul class="space-y-4">
        <li 
          class="border-b border-gray-200 pb-4 flex flex-col items-center justify-center"
          :class="{ 'opacity-50': disabled }"
        >
          <p class="text-base text-gray-600 truncate text-center"><strong>Tono:</strong> {{ infoItems.tone }}</p>
          <p class="text-base text-gray-600 truncate text-center"><strong>Marca:</strong> {{ infoItems.brand }}</p>
          <p class="text-base text-gray-600 truncate text-center"><strong>Repositorio:</strong> {{ infoItems.knowledgeBase.name }}</p>
        </li>
      </ul>
    </div>

    <!-- Botón de acción -->
    <BaseButton 
      v-if="!disabled && buttonText"
      class="z-10" 
      :variant="buttonVariant" 
      size="md" 
      @click.stop="buttonAction"
    >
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
    cardAction: Function,
    buttonVariant: {
      type: String,
      default: "primary",
    },
    staticMessage: String,
    buttonAction: Function,
    deleteAction: Function, // Nueva acción para eliminar
    infoItems: {
      type: Object,
      default: () => {},
    },
    assistantColor: {
      type: String,
      default: '#1ABC9C',
    },
    disabled: {
      type: Boolean,
      default: false, // Indica si la card está deshabilitada
    },
    isLinkedToMercadoLibre: {
      type: Boolean,
      default: false
    },
    isBeta: {
      type: Boolean,
      default: false
    }
  },
};
</script>

<style scoped>
/* Efectos de hover */
.hover\:scale-105:hover {
  transform: scale(1.05);
}

.hover\:shadow-2xl:hover {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.transition-transform {
  transition: transform 0.2s ease-in-out;
}

.cursor-pointer {
  cursor: pointer;
}

.truncate {
  display: -webkit-box;
  -webkit-line-clamp: 3; /* Limitar a 3 líneas */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.description {
  transition: color 0.3s ease, transform 0.3s ease;
}

.description:hover {
  color: #1ABC9C;
  transform: scale(1.05);
}

.opacity-50 {
  opacity: 0.5;
}

.pointer-events-none {
  pointer-events: none;
}

/* Estilo para la etiqueta de MercadoLibre */
.ml-badge {
  background-color: #fff159;
  color: #2D3277;
  border: 1px solid #2D3277;
  transition: all 0.3s ease;
}

.ml-badge:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

/* Estilo para la cinta Beta */
.ribbon-container {
  position: absolute;
  top: 0;
  right: 0;
  overflow: hidden;
  width: 100px;
  height: 100px;
  z-index: 10;
}

.ribbon {
  position: absolute;
  top: 15px;
  right: -40px;
  width: 150px;
  height: 30px;
  background-color: #8b5cf6;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
  transform: rotate(45deg);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  border: 1px solid #4c1d95;
  z-index: 20;
}

/* Eliminar los pseudo-elementos que no estamos usando */
.ribbon::before,
.ribbon::after {
  display: none;
}
</style>
