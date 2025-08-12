<template>
  <div
    class="card shadow-xl w-80 hover:shadow-2xl transition duration-300 transform hover:scale-105 cursor-pointer"
    :class="cardSpecialStyle"
    @click="handleButtonClick"
  >
    <!-- Parte superior -->
    <div 
      :class="['p-6', isSpecial ? 'top-card bg-black text-white' : 'top-card bg-yellow-400 text-black']"
    >
      <!-- Etiqueta de Recomendado -->
      <div 
        v-if="isSpecial" 
        class="absolute top-2 right-2 bg-yellow-300 text-black px-3 py-1 text-sm rounded"
      >
        Recomendado
      </div>
      
      <!-- Etiqueta de Plan Actual -->
      <div 
        v-if="isCurrentPlan" 
        class="absolute top-2 right-2 bg-green-300 text-white px-3 py-1 text-sm rounded"
      >
        Tu Plan
      </div>

      <h2 class="text-2xl font-semibold mb-4 text-left">{{ title }}</h2>
      <p 
        v-if="price && !isSpecial" 
        class="text-black text-4xl font-bold mb-2 text-left"
      >
        {{ price }}
        <span 
          v-if="price.startsWith('$')" 
          class="text-lg text-black"
        >/mes</span>
      </p>
      <p 
        v-if="price && isSpecial" 
        class="text-white text-4xl font-bold mb-4 text-left"
      >
        {{ price }}
        <span 
          v-if="price.startsWith('$')" 
          class="text-lg text-white"
        >/mes</span>
      </p>
      <p class="text-left mb-4 mt-4">{{ description }}</p>
      <div class="mt-auto flex justify-center">
        <BaseButton
          v-if="!isCurrentPlan"
          :variant="buttonVariant"
          size="lg"
          class="rounded-full px-6 py-2 mt-4"
          @click.stop="handleButtonClick"
        >
           {{ buttonText || 'Suscribirme'}}
        </BaseButton>

        <BaseButton
          v-if="isCurrentPlan"
          :variant="white"
          size="lg"
          disabled="true"
          class="rounded-full px-6 py-2 mt-4"
          @click.stop="handleButtonClick"
        >
          Suscripto
        </BaseButton>
      </div>
    </div>

    <!-- Parte inferior -->
    <div class="bottom-card bg-[#FFD7EF] text-black p-6 flex flex-col justify-between h-full">
      <ul class="text-gray-700 mb-6">
        <li
          v-for="(feature, index) in features"
          :key="index"
          class="mb-2 text-left flex items-center"
        >
          <i class="bx bx-check-circle text-black-500 mr-2"></i> {{ feature }}
        </li>
      </ul>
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
    title: String,
    price: String,
    description: String,
    features: Array,
    buttonText: String,
    buttonVariant: String,
    isSpecial: Boolean, // Identifica la card especial
    isCurrentPlan: Boolean, // Identifica si es el plan actual
  },
  computed: {
    cardSpecialStyle() {
      if (this.isCurrentPlan) {
        return "border-green-500";
      }
      return this.isSpecial ? "border-black" : "border-brightTurquoise";
    },
  },
  methods: {
    handleButtonClick() {
      if (!this.isCurrentPlan) {
        this.$emit("button-click", this.title); // Emite el título del plan al componente padre
      }
    },
  },
};
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  max-width: 380px;
  position: relative;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.card:hover {
  transform: scale(1.05);
  box-shadow: 0px 15px 40px rgba(0, 0, 0, 0.1);
}

.top-card {
  border-radius: 10px 10px 0px 0px;
}

.bottom-card {
  border-radius: 0px 0px 10px 10px;
}

@media (max-width: 768px) {
  .card {
    width: 100%;
    max-width: 360px;
    margin-bottom: 2rem;
  }
}

.bg-black .text-gray-200 {
  color: white !important;
}
</style>
