<script>
import BaseButton from '../components/ui/BaseButton.vue'
import { mapGetters, mapActions } from 'vuex'

export default {
  components: {
    BaseButton
  },
  data() {
    return {
      user: {},
      plans: [],
      actualPlan: null,
      assistants: [],
      mlSessions: [],
      loading: true
    };
  },
  computed: {
    ...mapGetters({
      latestQuestions: 'questions/getLatestQuestions',
      questionsLoading: 'questions/isLoading',
      questionsError: 'questions/getError',
      ecommerceTips: 'recommendations/getTips',
      hasAssistants: 'assistant/getAssistants'
    }),
    latestFiveQuestions() {
      return this.latestQuestions.slice(0, 3);
    }
  },
  methods: {
    ...mapActions({
      fetchLatestQuestions: 'questions/fetchLatestQuestions'
    }),
    goToPlans() {
      this.$router.push('/plans');
    },
    goToCreateAssistant() {
      this.$router.push('/assistant/personality');
    },
    formatDate(date) {
      return new Date(date).toLocaleString();
    },
    getStatusClass(status) {
      const classes = {
        'ANSWERED': 'bg-green-100 text-green-800',
        'UNANSWERED': 'bg-yellow-100 text-yellow-800',
        'PENDING': 'bg-blue-100 text-blue-800'
      };
      return classes[status] || 'bg-gray-100 text-gray-800';
    },
    getStatusText(status) {
      const texts = {
        'ANSWERED': 'Respondida',
        'UNANSWERED': 'Sin Responder',
        'PENDING': 'Pendiente'
      };
      return texts[status] || status;
    },
    goToMercadoLibre() {
      window.open('https://www.mercadolibre.com.ar/ventas/home', '_blank');
    },
    goToMercadoLibreConfig() {
      this.$router.push('/mercadolibre');
    }
  },
  async created() {
    try {
      // Cargar todos los datos necesarios
      await Promise.all([
        this.$store.dispatch('plans/getAllPlans'),
        this.$store.dispatch('user/fetchUserData'),
        this.$store.dispatch('recommendations/fetchEcommerceTips'),
        this.$store.dispatch("assistant/getAllAssistants"),
        this.$store.dispatch('recommendations/fetchMercadoLibreSessions'),
        this.fetchLatestQuestions()
      ]);

      // Actualizar el estado con los datos cargados
      this.plans = this.$store.getters['plans/getAllPlans'];
      this.user = this.$store.getters['user/getUser'];
      this.assistants = this.$store.getters["assistant/getAssistants"];
      this.mlSessions = this.$store.getters['recommendations/getMlSessions'];

      // Configurar el plan actual
      const subscription = this.user?.account?.subscription || this.user?.subscription;
      if (this.user && subscription) {
        this.actualPlan = this.plans.find(plan => plan.dlocalPlanId == subscription.planId);
        if (!this.actualPlan) {
          this.actualPlan = this.plans.find(plan => plan.name === 'Free');
        }
      } else {
        this.actualPlan = { name: 'Free' };
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      this.loading = false;
    }
  }
}
</script>

<template>
  <div class="flex flex-col main-container">
    <!-- Loading State -->
    <template v-if="loading">
      <!-- Banner Skeleton -->
      <div class="w-full p-4">
        <div class="max-w-7xl mx-auto border-2 border-gray-200 rounded-lg overflow-hidden animate-pulse">
          <div class="p-4">
            <div class="flex flex-col sm:flex-row items-center justify-between">
              <div class="flex items-center space-x-3 mb-4 sm:mb-0">
                <div class="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div class="h-6 bg-gray-200 rounded w-32"></div>
              </div>
              <div class="flex items-center space-x-4">
                <div class="h-4 bg-gray-200 rounded w-64 hidden md:block"></div>
                <div class="h-8 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tips Section Skeleton -->
      <div class="max-w-7xl mx-auto mt-8 p-4">
        <div class="flex items-center justify-between mb-6">
          <div>
            <div class="h-8 bg-gray-200 rounded w-64 mb-2"></div>
            <div class="h-4 bg-gray-200 rounded w-96"></div>
          </div>
          <div class="w-10 h-10 bg-gray-200 rounded-full"></div>
        </div>

        <div class="flex justify-center">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full">
            <div v-for="i in 3" :key="i" class="border-2 border-gray-200 rounded-lg p-6">
              <div class="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div class="h-20 bg-gray-200 rounded w-full mb-4"></div>
              <div class="bg-gray-100 p-3 rounded-lg">
                <div class="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Questions Section Skeleton -->
      <div class="max-w-7xl mx-auto mt-12 p-4">
        <div class="flex items-center justify-between mb-6">
          <div>
            <div class="h-8 bg-gray-200 rounded w-48 mb-2"></div>
            <div class="h-4 bg-gray-200 rounded w-96"></div>
          </div>
          <div class="w-10 h-10 bg-gray-200 rounded-full"></div>
        </div>

        <div class="border-2 border-gray-200 rounded-lg">
          <div class="p-8 text-center">
            <div class="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
            <div class="h-6 bg-gray-200 rounded w-64 mx-auto mb-2"></div>
            <div class="h-4 bg-gray-200 rounded w-96 mx-auto mb-4"></div>
            <div class="h-10 bg-gray-200 rounded w-48 mx-auto"></div>
          </div>
        </div>
      </div>
    </template>

    <!-- Contenido Real -->
    <template v-else>
      <!-- Banner del Plan -->
      <div class="w-full p-4">
        <div 
          class="max-w-7xl mx-auto border-2 border-black rounded-lg overflow-hidden shadow-md"
          :class="actualPlan?.name === 'Free' ? 'bg-yellow-100 hover:bg-yellow-200' : 'bg-green-100'"
          :style="actualPlan?.name === 'Free' ? 'cursor: pointer' : ''"
          @click="actualPlan?.name === 'Free' ? goToPlans() : null"
        >
          <!-- Contenido Principal -->
          <div class="p-4">
            <div class="flex flex-col sm:flex-row items-center justify-between">
              <!-- Información del Plan -->
              <div class="flex items-center space-x-3 mb-4 sm:mb-0">
                <span class="text-2xl">
                  {{ actualPlan?.name === 'Free' ? '🚀' : '✨' }}
                </span>
                <div>
                  <span class="text-lg font-medium block sm:inline">
                    Plan actual:
                    <span class="font-bold text-black">
                      {{ actualPlan?.name }}
                    </span>
                  </span>
                </div>
              </div>
              
              <!-- Botón y Mensaje de Upgrade -->
              <div v-if="actualPlan?.name === 'Free'" class="flex items-center space-x-4">
                <p class="text-sm text-gray-700 hidden md:block">
                  ¡Potencia tu negocio! Accede a más asistentes, respuestas automáticas y funcionalidades premium
                </p>
                <BaseButton
                  variant="primary"
                  size="sm"
                  class="whitespace-nowrap"
                >
                  Mejorar Plan →
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sección de Tips de IA -->
      <div class="max-w-7xl mx-auto mt-8 p-4">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-2xl font-bold">Potencia tus Ventas con IA</h2>
            <p class="text-gray-600 mt-1">Descubre cómo la IA puede mejorar tu negocio en MercadoLibre</p>
          </div>
          <i class="fas fa-robot text-3xl text-blue-500"></i>
        </div>

        <div class="flex justify-center">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl">
            <div 
              v-for="(tip, index) in ecommerceTips" 
              :key="index"
              class="relative overflow-hidden rounded-lg border-2 border-black"
              :style="{ backgroundColor: tip.bgColor || '#ffffff' }"
            >
              <!-- Contenido -->
              <div class="p-6 relative">
                <div class="flex items-center mb-4">
                  <h3 class="text-lg font-bold">{{ tip.title }}</h3>
                </div>

                <p class="text-gray-700 mb-4 min-h-[60px]">{{ tip.description }}</p>

                <!-- Estadística -->
                <div class="bg-white bg-opacity-70 p-3 rounded-lg backdrop-blur-sm">
                  <div class="flex items-center">
                    <i class="fas fa-chart-line text-green-500 mr-2"></i>
                    <p class="text-sm font-medium text-gray-800">{{ tip.stat }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Alerta de Límite de Respuestas -->
      <div v-if="user?.limits?.marketPlaceResponses <= 0" 
           class="max-w-7xl mx-auto px-4 mt-2">
        <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
          <div class="flex items-start">
            <div class="flex-shrink-0">
              <i class="bx bx-error text-2xl text-yellow-400"></i>
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-yellow-800">
                Límite de respuestas alcanzado
              </h3>
              <div class="mt-2 text-sm text-yellow-700">
                <p>
                  Has alcanzado el límite de respuestas automáticas para MercadoLibre. 
                  Para continuar respondiendo preguntas, podés:
                </p>
                <ul class="list-disc list-inside mt-2 space-y-1">
                  <li>Esperar al próximo ciclo de facturación</li>
                  <li>
                    <a @click="goToPlans" 
                       class="text-yellow-800 underline cursor-pointer hover:text-yellow-900">
                      Mejorar tu plan actual
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Últimas Preguntas -->
      <div class="max-w-7xl mx-auto mt-8 p-4">
        <h2 class="text-2xl font-bold mb-4">Últimas Preguntas</h2>
        
        <!-- Loading State -->
        <div v-if="questionsLoading" class="animate-pulse">
          <div v-for="i in 5" :key="i" 
               class="bg-white rounded-lg shadow p-4 mb-4">
            <div class="flex items-start space-x-4">
              <div class="w-16 h-16 bg-gray-200 rounded"></div>
              <div class="flex-1">
                <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div class="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div class="h-4 bg-gray-200 rounded w-full"></div>
              </div>
            </div>
          </div>
        </div>


        <!-- No Assistant Configured -->
        <div v-else-if="hasAssistants.length === 0" 
             class="bg-white rounded-lg shadow-lg p-8 text-center border-2 border-black">
          <i class="bx bx-bot text-5xl text-gray-400 mb-4"></i>
          <h3 class="text-xl font-semibold mb-2">No ténes asistentes configurados</h3>
          <p class="text-gray-600 mb-4">
            Configurá un asistente responder preguntas automáticamente
          </p>
          <BaseButton @click="goToCreateAssistant" variant="primary">
            Crear Asistente
          </BaseButton>
        </div>

        <!-- No Questions -->
        <div v-else-if="!latestQuestions.length" 
             class="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg  shadow-lg p-12 text-center max-w-2xl mx-auto border-2 border-black">
          <div class="mb-6">
            <h3 class="text-2xl font-bold text-gray-800 mb-3">
              ¡Tu bandeja está vacía!
            </h3>
            <p class="text-gray-600 text-lg mb-8 max-w-md mx-auto leading-relaxed">
              Automatizá las respuestas de tu tienda y enfocate en hacer crecer tu negocio mientras nosotros nos encargamos de tus clientes
            </p>
          </div>
          
          <BaseButton 
            @click="goToMercadoLibreConfig" 
            variant="primary"
            class="flex items-center justify-center mx-auto group hover:scale-105 transform transition-all duration-200"
          >
            <i class="fas fa-cog mr-2 group-hover:rotate-45 transition-transform duration-300"></i>
            Configurar MercadoLibre
          </BaseButton>
        </div>

        <!-- Questions List -->
        <div v-else class="space-y-4 max-w-4xl mx-auto">
          <div v-for="question in latestFiveQuestions" 
               :key="question.id" 
               class="bg-white rounded-lg shadow-lg p-6 transition-all hover:shadow-xl">
            <div class="flex items-start space-x-4">
              <img :src="question.product.thumbnail" 
                   :alt="question.product.title"
                   class="w-16 h-16 object-cover rounded-lg">
              <div class="flex-1">
                <h3 class="font-medium text-gray-900">{{ question.product.title }}</h3>
                <p class="text-sm text-gray-500 mb-2">
                  {{ question.user.nickname }} - {{ formatDate(question.date) }}
                </p>
                <div class="bg-gray-50 rounded-lg p-3 mb-2">
                  <p class="text-gray-700">{{ question.question }}</p>
                </div>
                <div v-if="question.answer" 
                     class="bg-blue-50 rounded-lg p-3 mb-2">
                  <p class="text-blue-700">
                    <span class="font-medium">Respuesta:</span> {{ question.answer }}
                  </p>
                </div>
                <span :class="getStatusClass(question.status)" 
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                  {{ getStatusText(question.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sección de productos -->
      <div class="space-y-4">

        <div v-for="(product, index) in latestThreeProducts" 
             :key="product.id || index"
             class="bg-white rounded-xl border-2 border-black p-6 hover:shadow-lg transition-all">
          <!-- ... contenido del producto ... -->
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* Animación suave para el hover */
.bg-yellow-100 {
  transition: all 0.3s ease;
}

.bg-yellow-100:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

/* Responsive */
@media (max-width: 640px) {
  .banner-text {
    font-size: 0.875rem;
  }
}

/* Agregar estas clases al estilo existente */
.backdrop-blur-sm {
  backdrop-filter: blur(4px);
}

.main-container {
    width: 100%;
    padding-bottom: 5rem; /* Ajusta según la altura de la barra */
  }

  @media (max-width: 768px) {
  .main-container {
    width: 100%;
    padding-bottom: 5rem; /* Mayor margen para la vista móvil */
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: .5;
  }
}
</style>
