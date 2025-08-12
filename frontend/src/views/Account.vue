<template>
  <div class="flex flex-col p-4 mt-10 justify-center items-center main-container">
    <!-- Información de cuenta actual -->
    <div class="bg-white shadow-md rounded-lg p-6 border-2 border-black w-full max-w-2xl mb-8">
      <h2 class="text-2xl font-bold mb-6">Información de la Cuenta</h2>
      
      <!-- Email -->
      <div>
        <BaseInput
          label="Correo Electrónico:"
          :modelValue="user.email"
          disabled
          customClasses="bg-gray-100"
        />
      </div>

      <!-- Change Password (Disabled) -->
      <div class="mt-4">
        <BaseInput
          label="Cambiar Contraseña:"
          type="password"
          disabled
          customClasses="bg-gray-100"
        />
        <small class="text-gray-500 block text-center mt-2">Esta función estará disponible pronto.</small>
      </div>

      <!-- Account Plan -->
      <div class="mt-4">
        <label class="block text-gray-700">Plan de la Cuenta:</label>
        <p
          class="mt-1 block w-full border border-gray-300 rounded-md p-2 text-center"
          :class="user.plan !== 'Free' ? 'bg-green-100 text-black-800' : 'bg-gray-100'"
        >
          {{ actualPlan?.name }}
        </p>
      </div>

      <!-- Creation Date -->
      <div class="mt-4">
        <label class="block text-gray-700">Fecha de Creación:</label>
        <p class="mt-1 block w-full border border-gray-300 rounded-md p-2 bg-gray-100 text-center">
          {{ formattedCreationDate }}
        </p>
      </div>

      <!-- Terms of Service -->
      <div class="mt-4">
        <p class="text-gray-600 text-sm text-center">
          Al usar este servicio, aceptas nuestros <router-link to="/terms" class="text-blue-500 underline">Términos de Servicio</router-link>.
        </p>
      </div>
    </div>

    <!-- Límites del Plan -->
    <div class="bg-white shadow-md rounded-lg p-6 border-2 border-black w-full max-w-2xl">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold">Límites del Plan</h2>
        <span class="text-sm text-gray-500">
          Plan {{ actualPlan?.name }}
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Asistentes -->
        <div class="border-2 border-black rounded-lg p-4 bg-blue-50">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center">
              <i class="fas fa-robot text-blue-500 text-xl mr-2"></i>
              <h3 class="font-semibold">Asistentes</h3>
            </div>
            <span class="text-sm font-medium">
              {{ actualPlan?.limits?.assistants - user?.limits?.assistants }}/{{ actualPlan?.limits?.assistants || 1}}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div 
              class="bg-blue-500 h-2 rounded-full transition-all duration-300"
              :style="{
                width: `${((actualPlan?.limits?.assistants - user?.limits?.assistants || 0) / (actualPlan?.limits?.assistants || 1)) * 100}%`
              }"
            ></div>
          </div>
        </div>

        <!-- Publicaciones de Marketplace -->
        <div class="border-2 border-black rounded-lg p-4 bg-green-50">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center">
              <i class="fas fa-store text-green-500 text-xl mr-2"></i>
              <h3 class="font-semibold">Publicaciones ML</h3>
            </div>
            <span class="text-sm font-medium">
              
              {{ actualPlan?.limits?.marketPlacePublications - user?.limits?.marketPlacePublications }}/{{ actualPlan?.limits?.marketPlacePublications || 1}}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div 
              class="bg-green-500 h-2 rounded-full transition-all duration-300"
              :style="{
                width: `${((actualPlan?.limits?.marketPlacePublications - user?.limits?.marketPlacePublications || 0) / (actualPlan?.limits?.marketPlacePublications || 1)) * 100}%`
              }"
            ></div>
          </div>
        </div>

        <!-- Respuestas de Marketplace -->
        <div class="border-2 border-black rounded-lg p-4 bg-purple-50">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center">
              <i class="fas fa-comments text-purple-500 text-xl mr-2"></i>
              <h3 class="font-semibold">Respuestas ML</h3>
            </div>
            <span class="text-sm font-medium">
              {{ actualPlan?.limits?.marketPlaceResponses - user?.limits?.marketPlaceResponses }}/{{ actualPlan?.limits?.marketPlaceResponses || 1 }}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div 
              class="bg-purple-500 h-2 rounded-full transition-all duration-300"
              :style="{
                width: `${((actualPlan?.limits?.marketPlaceResponses - user?.limits?.marketPlaceResponses || 0) / (actualPlan?.limits?.marketPlaceResponses || 1)) * 100}%`
              }"
            ></div>
          </div>
        </div>

        <!-- Base de Conocimiento -->
        <div class="border-2 border-black rounded-lg p-4 bg-yellow-50">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center">
              <i class="fas fa-brain text-yellow-500 text-xl mr-2"></i>
              <h3 class="font-semibold">Base de Conocimiento</h3>
            </div>
            <span class="text-sm font-medium">
              {{ actualPlan?.limits?.knowledgeBase - user?.limits?.knowledgeBase }}/{{ actualPlan?.limits?.knowledgeBase || 1 }}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div 
              class="bg-yellow-500 h-2 rounded-full transition-all duration-300"
              :style="{
                width: `${((actualPlan?.limits?.knowledgeBase - user?.limits?.knowledgeBase || 0) / (actualPlan?.limits?.knowledgeBase || 1)) * 100}%`
              }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import BaseInput from '@/components/ui/BaseInput.vue';

export default {
  name: 'Account',
  components: {
    BaseInput
  },
  data() {
    return {
      user: {},
      plans: [],
      actualPlan: null
    };
  },
  computed: {
    formattedCreationDate() {
      if (this.user.createdAt) {
        const date = new Date(this.user.createdAt);
        return date.toLocaleDateString('es-ES', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      }
      return '';
    }
  },
  async created() {
    await this.$store.dispatch('plans/getAllPlans');
    this.plans = this.$store.getters['plans/getAllPlans'];
    const user = this.$store.getters['user/getUser'];
    const subscription = user?.account?.subscription || user?.subscription;
    if (user && subscription) {
      this.actualPlan = this.plans.find(plan => plan.dlocalPlanId == subscription.planId);
      if (!this.actualPlan) {
        this.actualPlan = this.plans.find(plan => plan.name === 'Free');
      }
    } else {
      this.actualPlan = { name: 'Free' };
    }
    await this.$store.dispatch('user/fetchUserData');
    this.user = this.$store.getters['user/getUser'];
  }
};
</script>

<style scoped>
.h-2 {
  height: 0.5rem;
}

/* Animación para las barras de progreso */
.bg-blue-500, .bg-green-500, .bg-purple-500, .bg-yellow-500 {
  transition: width 1s ease-in-out;
}

/* Hover effect para las cards */
.border-2:hover {
  transform: translateY(-2px);
  transition: transform 0.2s ease;
}

.main-container {
    width: 100%;
    padding-bottom: 5rem; /* Ajusta según la altura de la barra */
  }

  @media (max-width: 768px) {
  .main-container {
    width: 100%;
    padding-bottom: 6rem; /* Mayor margen para la vista móvil */
  }
}
</style>