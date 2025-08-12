<template>
  <div class="flex flex-col main-container">
    <!-- Loading State -->
    <template v-if="loading">
      <div class="w-full max-w-7xl mx-auto p-4">
        <!-- Header Skeleton -->
        <div class="text-center mb-12 animate-pulse">
          <div class="h-8 bg-gray-200 rounded w-64 mx-auto mb-3"></div>
          <div class="h-4 bg-gray-200 rounded w-96 mx-auto"></div>
        </div>

        <!-- Grid de Personalidades Skeleton -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="i in 6" :key="i" class="border-2 border-gray-200 rounded-lg animate-pulse">
            <!-- Card Header -->
            <div class="p-6 border-b border-gray-200">
              <div class="flex items-center space-x-4 mb-4">
                <div class="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div>
                  <div class="h-5 bg-gray-200 rounded w-32 mb-2"></div>
                  <div class="h-4 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
              <div class="space-y-2">
                <div class="h-4 bg-gray-200 rounded w-full"></div>
                <div class="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>

            <!-- Card Footer -->
            <div class="p-4 bg-gray-50">
              <div class="flex justify-between items-center">
                <div class="space-y-2">
                  <div class="h-4 bg-gray-200 rounded w-20"></div>
                  <div class="h-4 bg-gray-200 rounded w-16"></div>
                </div>
                <div class="h-10 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Contenido Real -->
    <template v-else>
      <div class="personality-container flex flex-col p-4 items-center px-4">
        <div class="bg-white p-10 rounded-lg shadow-lg w-full max-w-lg border-2 border-black overflow-y-auto max-h-[calc(80vh-60px)] min-h-[calc(80vh-60px)] sm:max-h-[95vh]">
          <!-- Contenedor con scroll interno -->
          <div>

            <!-- Campo: Nombre -->
            <div class="mb-6">
              <BaseInput
                label="Nombre del asistente"
                id="name"
                placeholder="Ingresá el nombre del asistente"
                v-model="form.name"
              />
              <p v-if="errors.name" class="text-red-500 text-sm">{{ errors.name }}</p>
            </div>

            <!-- Campo: Tono y voz -->
            <div class="mb-6">
              <BaseInput
                label="Tono y voz del asistente"
                id="tone"
                placeholder="Ejemplo: Profesional, amigable, casual"
                v-model="form.tone"
              />
              <p v-if="errors.tone" class="text-red-500 text-sm">{{ errors.tone }}</p>
            </div>

            <!-- Campo: Marca/empresa -->
            <div class="mb-6">
              <BaseInput
                label="Nombre de la marca o empresa"
                id="brand"
                placeholder="Nombre de la marca o empresa"
                v-model="form.brand"
              />
              <p v-if="errors.brand" class="text-red-500 text-sm">{{ errors.brand }}</p>
            </div>

            <!-- Campo: Descripción de la marca -->
            <div class="mb-6">
              <BaseTextArea
                label="Descripción de la marca"
                id="description"
                placeholder="Describí la marca o negocio del asistente"
                v-model="form.description"
                type="textarea"
              />
              <p v-if="errors.description" class="text-red-500 text-sm">{{ errors.description }}</p>
            </div>

            <!-- Campo: Entrenamiento -->
            <div class="mb-6">
              <div class="flex">
                <label for="training" class="block text-sm font-medium text-black mb-2">
                Entrenamiento
                </label>
                <HelpButton 
                  class="ml-2"
                  :message="
                    'Tu asistente tiene inteligencia artificial. Para que sepa sobre tu negocio es necesario entrenarlo con información'
                  " 
                  variant="warning" 
                />
              </div>

              <div>
                <BaseFileUploader class="mt-2" v-model="form.knowledgeBase" />
              </div>
              <p v-if="errors.knowledgeBase" class="text-red-500 text-sm">{{ errors.knowledgeBase }}</p>
            </div>
          </div>

          <!-- Botón: Crear -->
          <div class="mt-8">
            <BaseButton
              class="w-full"
              variant="primary"
              size="md"
              @click="handleCreate"
            >
              Crear asistente
            </BaseButton>
          </div>
        </div>

        <!-- Modal de Felicitaciones -->
        <CongratulationsModal :visible="showCongratulationsModal" />
        
        <!-- Modal de Actualización de Plan -->
        <UpgradePlanModal 
          :visible="showUpgradeModal" 
          @close="closeUpgradeModal"
          title="Límite de Asistentes"
          description="Has alcanzado el límite de asistentes para tu plan actual. Actualiza tu plan para crear más asistentes y acceder a características adicionales."
        />
      </div>
    </template>
  </div>
</template>

<script>
import BaseInput from "@/components/ui/BaseInput.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import BaseTextArea from "@/components/ui/BaseTextArea.vue";
import BaseFileUploader from "@/components/ui/BaseFileUploader.vue";
import CongratulationsModal from "@/components/ui/CongratulationsModal.vue";
import UpgradePlanModal from "@/components/ui/UpgradePlanModal.vue";
import confetti from "canvas-confetti";
import HelpButton from "../../components/ui/HelpButton.vue"

export default {
  components: {
    BaseInput,
    BaseButton,
    BaseTextArea,
    BaseFileUploader,
    CongratulationsModal,
    UpgradePlanModal,
    HelpButton
  },
  data() {
    return {
      form: {
        name: "",
        tone: "",
        description: "",
        brand: "",
        training: "",
        knowledgeBase: null,
      },
      isLoading: false,
      errors: {}, // Objeto para manejar errores
      showCongratulationsModal: false, // Estado del modal de felicitaciones
      showUpgradeModal: false, // Estado del modal de actualización de plan
      loading: true,
    };
  },
  async created() {
    this.loading = false;
  },
  methods: {
    validateForm() {
      // Reinicia los errores
      this.errors = {};

      // Validaciones
      if (!this.form.name) {
        this.errors.name = "El nombre del asistente es obligatorio.";
      }
      if (!this.form.tone) {
        this.errors.tone = "El tono y voz del asistente es obligatorio.";
      }
      if (!this.form.brand) {
        this.errors.brand = "El nombre de la marca o empresa es obligatorio.";
      }
      if (!this.form.description) {
        this.errors.description = "La descripción de la marca es obligatoria.";
      }
      if (!this.form.knowledgeBase) {
        this.errors.knowledgeBase = "Debes subir un archivo de entrenamiento.";
      }

      // Retorna true si no hay errores
      return Object.keys(this.errors).length === 0;
    },
    async handleCreate() {
      if (!this.isLoading) {
        if (!this.validateForm()) {
          return;
        }
        this.isLoading = true;
        try {
          await this.$store.dispatch("assistant/createAssistant", this.form);
          this.isLoading = false;
          this.showCongratulationsModal = true;
          this.launchConfetti();
        } catch (error) {
          this.isLoading = false;
          if (error.message === 'No tienes más asistentes disponibles.') {
            this.showUpgradeModal = true;
          } else {
            this.errors.general = error.message;
          }
        }
      }
    },
    closeUpgradeModal() {
      this.showUpgradeModal = false;
      this.$router.push({ path: "/assistant" });
    },
    launchConfetti() {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    },
  },
};
</script>

<style scoped>
.main-container {
  width: 100%;
  padding-bottom: 5rem;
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

@media (max-width: 768px) {
  .main-container {
    padding-bottom: 6rem;
  }
}

@media (min-width: 768px) {
  .personality-container  {
    margin-top: 20px;
  }

  /* Estilo para el contenedor con scroll en dispositivos móviles */
  .form-container {
    max-height: 80vh; /* Máxima altura como porcentaje del viewport */
    min-height: 80vh; /* Mínima altura como porcentaje del viewport */
    overflow-y: auto; /* Activar scroll vertical */

  }
  
}

@media  (max-width: 1024px) {
/* Personalización del scroll */
  .form-container::-webkit-scrollbar {
    width: 4px; /* Ancho del scroll */
  }

  .form-container::-webkit-scrollbar-thumb {
    background-color: #a0aec0; /* Color del scroll */
    border-radius: 10px;
  }

  .form-container::-webkit-scrollbar-thumb:hover {
    background-color: #718096; /* Color del scroll al pasar el mouse */
  }

  .fixed {
    z-index: 1000;
  }
}

</style>
