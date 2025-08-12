<template>
  <div class="flex flex-col items-center min-h-screen">
    <!-- Container principal con ancho máximo -->
    <div class="w-full max-w-3xl px-4 py-10">
      <!-- Skeleton Loading -->
      <div v-if="isLoading">
        <!-- Header Skeleton -->
        <div class="mb-12 animate-pulse">
          <div class="h-8 bg-gray-200 rounded-lg w-48 mb-2"></div>
          <div class="h-6 bg-gray-200 rounded-lg w-72"></div>
        </div>

        <!-- Content Skeleton -->
        <div class="text-center">
          <div class="border-2 border-gray-200 rounded-2xl p-8 mb-12">
            <div class="flex flex-col items-center">
              <!-- Icon Skeleton -->
              <div class="w-16 h-16 bg-gray-200 rounded-full mb-6"></div>
              <!-- Title Skeleton -->
              <div class="h-7 bg-gray-200 rounded-lg w-48 mb-4"></div>
              <!-- Text Skeleton -->
              <div class="h-5 bg-gray-200 rounded-lg w-full max-w-md mb-8"></div>
              <!-- Button Skeleton -->
              <div class="h-12 bg-gray-200 rounded-lg w-64"></div>
            </div>
          </div>

          <!-- Features Skeleton -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div class="feature-card animate-pulse">
              <div class="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-4"></div>
              <div class="h-6 bg-gray-200 rounded-lg w-36 mx-auto mb-3"></div>
              <div class="h-4 bg-gray-200 rounded-lg w-48 mx-auto"></div>
            </div>

            <div class="feature-card animate-pulse">
              <div class="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-4"></div>
              <div class="h-6 bg-gray-200 rounded-lg w-36 mx-auto mb-3"></div>
              <div class="h-4 bg-gray-200 rounded-lg w-48 mx-auto"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Contenido Real -->
      <div v-else>
        <!-- Header con animación de fade -->
        <div class="mb-12 fade-in">
          <h2 class="text-3xl font-bold mb-2">MercadoLibre</h2>
          <p class="text-gray-600 text-lg">
            {{ isConnected ? 'Tu cuenta está conectada' : 'Conecta tu cuenta para automatizar' }}
          </p>
        </div>

        <!-- Contenido Principal con animación de slide -->
        <div class="text-center slide-up">
          <!-- Vista de Éxito -->
          <div v-if="isConnected" class="success-container p-8 rounded-2xl border-2 border-black">
            <div class="success-icon mb-6">
              <i class="bx bx-check-circle text-6xl text-green-500"></i>
            </div>
            <h3 class="text-3xl font-bold mb-4 text-green-800">¡Felicitaciones!</h3>
            <p class="text-gray-700 text-lg max-w-xl mx-auto mb-8">
              Tu cuenta de MercadoLibre ha sido conectada exitosamente. 
              Ya podés comenzar a utilizar todas las funcionalidades.
            </p>
            <BaseButton
              variant="primary"
              size="lg"
              @click="goToMercadoLibre"
              class="pulse-animation"
            >
              <i class="bx bx-store mr-2"></i>
              Comenzar a usar MercadoLibre
            </BaseButton>
          </div>

          <!-- Vista de Conexión -->
          <div v-else class="connect-container">
            <div class="connection-step p-8 rounded-2xl border-2 border-black mb-12">
              <i class="bx bx-link text-5xl text-blue-500 mb-6"></i>
              <h3 class="text-2xl font-bold mb-4 text-blue-800">Conectar Cuenta</h3>
              
              <!-- Selector de País -->
              <div class="mb-8 max-w-md mx-auto">
                <label class="block text-gray-700 text-sm font-bold mb-2">
                  Selecciona tu país
                </label>
                <div class="relative">
                  <select
                    v-model="selectedCountry"
                    class="block appearance-none w-full bg-white border-2 border-gray-300 hover:border-gray-400 px-4 py-2 pr-8 rounded-lg leading-tight focus:outline-none focus:border-blue-500"
                  >
                    <option
                      v-for="country in countries"
                      :key="country.id"
                      :value="country"
                    >
                      {{ country.name }}
                    </option>
                  </select>
                  <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <i class="bx bx-chevron-down text-xl"></i>
                  </div>
                </div>
              </div>

              <div class="bg-blue-50 p-4 rounded-lg mb-6 text-sm">
                <h4 class="font-bold text-blue-800 mb-2">¿Qué permisos solicitamos?</h4>
                <ul class="space-y-2 text-blue-700">
                  <li class="flex items-center">
                    <i class="bx bx-check-circle mr-2"></i>
                    Ver y responder preguntas de tus publicaciones
                  </li>
                  <li class="flex items-center">
                    <i class="bx bx-check-circle mr-2"></i>
                    Crear y gestionar publicaciones
                  </li>
                  <li class="flex items-center text-gray-600 italic">
                    <i class="bx bx-info-circle mr-2"></i>
                    No tendremos acceso a tu información personal ni datos sensibles
                  </li>
                </ul>
              </div>

              <p class="text-gray-700 text-lg max-w-xl mx-auto mb-8">
                Para conectar tu cuenta de MercadoLibre {{ selectedCountry ? `${selectedCountry.name}` : '' }}, 
                hacé click en el botón y seguí los pasos
              </p>
              
              <BaseButton
                variant="primary"
                size="lg"
                @click="connectToMercadoLibre"
                class="hover-scale"
              >
                <i class="bx bx-plug mr-2"></i>
                Conectar con MercadoLibre
              </BaseButton>
            </div>

            <!-- Información Adicional con cards mejoradas -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <!-- Tutorial Header -->
              <div class="md:col-span-2 mb-4">
                <h3 class="text-xl font-bold text-gray-800 mb-2">¿Cómo funciona?</h3>
                <p class="text-gray-600">Conocé las ventajas de conectar tu cuenta</p>
              </div>

              <!-- Card 1: Respuestas Inmediatas -->
              <div class="info-card relative tutorial-card">
                <div class="tutorial-number">1</div>
                <div class="icon-container">
                  <i class="bx bx-time text-3xl text-blue-500"></i>
                </div>
                <h4 class="text-xl font-semibold mb-3">Respuesta Inmediata</h4>
                <p class="text-gray-600 text-base">
                  No pierdas ventas. El asistente responde las preguntas de tus clientes en segundos, las 24 horas.
                </p>
                <div class="mt-4 text-sm text-gray-500">
                  <p class="flex items-center">
                    <i class="bx bx-bulb text-yellow-500 mr-2"></i>
                    Ejemplo: Respuestas automáticas sobre stock, precios y envíos
                  </p>
                </div>
              </div>

              <!-- Card 2: Control Total -->
              <div class="info-card relative tutorial-card">
                <div class="tutorial-number">2</div>
                <div class="icon-container">
                  <i class="bx bx-check-shield text-3xl text-purple-500"></i>
                </div>
                <h4 class="text-xl font-semibold mb-3">Control Total</h4>
                <p class="text-gray-600 text-base">
                  Configura las respuestas como prefieras y mantén el control de tu tienda en todo momento.
                </p>
                <div class="mt-4 text-sm text-gray-500">
                  <p class="flex items-center">
                    <i class="bx bx-bulb text-yellow-500 mr-2"></i>
                    Ejemplo: Personaliza el tono y estilo de las respuestas
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import BaseButton from '@/components/ui/BaseButton.vue';
import config from '@/config';

export default {
  name: 'MercadoLibreConnect',
  components: {
    BaseButton
  },
  data() {
    return {
      isConnected: false,
      mlChannel: null,
      code: null,
      isLoading: true,
      selectedCountry: null,
      showError: false,
      countries: config.mercadolibre.countries
    };
  },
  methods: {
    connectToMercadoLibre() {
      if (!this.selectedCountry) {
        this.showError = true;
        return;
      }

      const authUrl = this.getAuthUrl(this.selectedCountry);
      window.location.href = authUrl;
    },
    getAuthUrl(country) {
      return `${country.auth_url}/authorization?response_type=code&client_id=${config.mercadolibre.appId}&redirect_uri=${config.mercadolibre.redirectUri}`;
    },
    goToMercadoLibre() {
      this.$router.push('/mercadolibre');
    },
    async loadConfig() {
      try {
        const mlConfig = await this.$store.dispatch('channel/getMercadoLibreConfig');
        if (mlConfig) {
          this.mlChannel = mlConfig;
          this.code = mlConfig.credentials.authorizationCode;
          if (this.code) {
            await this.$store.dispatch('channel/exchangeMercadoLibreCode');
          }
          this.isConnected = true;
        }
      } catch (error) {
        console.error('Error al cargar la configuración:', error);
      } finally {
        this.isLoading = false;
      }
    },
  },
  async created() {
    console.log(config)

    this.isLoading = true;
    await this.loadConfig();

    if (!this.code) {
      const code = new URLSearchParams(window.location.search).get('code');
      if (code) {
        try {
          await this.$store.dispatch('channel/saveMercadoLibreCode', code);
          console.log('Intentando obtener token');
          await this.$store.dispatch('channel/exchangeMercadoLibreCode');
          this.isConnected = true;
          window.history.replaceState({}, document.title, '/mercadolibre/connect');
        } catch (error) {
          console.error('Error guardando el código:', error);
        }
      }
    }
    this.isLoading = false;

    // Establecer Argentina como país por defecto
    this.selectedCountry = this.countries.find(country => country.id === 'MLA');
  },
  watch: {
    selectedCountry() {
      this.showError = false;
    }
  }
};
</script>

<style scoped>
.main-container {
  width: 100%;
  padding-bottom: 5rem;
}

/* Animaciones */
.fade-in {
  animation: fadeIn 0.8s ease-out;
}

.slide-up {
  animation: slideUp 0.8s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Cards */
.feature-card {
  @apply p-6 rounded-xl border-2 border-gray-200 bg-white;
}

.feature-card:hover {
  @apply transform -translate-y-1 shadow-lg;
}

.icon-container {
  @apply w-16 h-16 rounded-full flex items-center justify-center mx-auto;
}

/* Botones */
.hover-scale {
  transition: transform 0.2s ease;
}

.hover-scale:hover {
  transform: scale(1.05);
}

.pulse-animation {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
}

/* Success Container */
.success-container {
  animation: successAppear 0.5s ease-out;
}

.success-icon {
  animation: iconBounce 1s ease-out;
}

@keyframes successAppear {
  from {
    transform: scale(0.9);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes iconBounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-20px);
  }
  60% {
    transform: translateY(-10px);
  }
}

@media (max-width: 768px) {
  .max-w-3xl {
    @apply px-4;
  }
  
  .feature-card {
    margin-bottom: 1rem;
  }
}

/* Añadir animación para el skeleton */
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

/* Estilos para el select */
select:focus {
  box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.5);
}

/* Reemplazar feature-card por info-card sin efectos hover */
.info-card {
  @apply p-6 rounded-xl border-2 border-gray-200 bg-white;
}

.icon-container {
  @apply w-16 h-16 rounded-full flex items-center justify-center mx-auto;
}

@media (max-width: 768px) {
  .info-card {
    margin-bottom: 1rem;
  }
}

.tutorial-card {
  @apply p-6 rounded-xl border-2 border-gray-200 bg-white relative;
}

.tutorial-number {
  @apply absolute -top-3 -left-3 w-8 h-8 rounded-full bg-blue-500 text-white 
         flex items-center justify-center font-bold text-lg 
         border-2 border-white shadow-lg;
}

.info-card {
  @apply p-6 rounded-xl border-2 border-gray-200 bg-white;
  transition: transform 0.2s ease;
}

/* Responsive */
@media (max-width: 768px) {
  .tutorial-number {
    @apply -top-4 -left-4;
  }
}
</style> 