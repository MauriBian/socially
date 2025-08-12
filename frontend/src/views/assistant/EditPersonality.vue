<template>
    <div class="personality-container flex flex-col p-4 items-center px-4">
      <div class="bg-white p-10 rounded-lg shadow-lg w-full max-w-lg border-2 border-black overflow-y-auto max-h-[calc(80vh-60px)] min-h-[calc(80vh-60px)] sm:max-h-[95vh]">
        <!-- Contenedor con scroll interno -->
        <div>  
          <!-- Campo: Nombre -->
          <div class="mb-6">
            <BaseInput
              label="Nombre del asistente"
              id="name"
              placeholder="Ingresa el nombre del asistente"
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
              placeholder="Describe la marca o negocio del asistente"
              v-model="form.description"
              type="textarea"
            />
            <p v-if="errors.description" class="text-red-500 text-sm">{{ errors.description }}</p>
          </div>
  
          <!-- Campo: Entrenamiento -->
          <div class="mb-6">
            <label for="training" class="block text-sm font-medium text-black mb-2">
              Entrenamiento
            </label>
            <div>
              <BaseFileUploader v-model="form.knowledgeBase" :initValue="form.knowledgeBase"/>
              <p v-if="errors.knowledgeBase" class="text-red-500 text-sm">{{ errors.knowledgeBase }}</p>
            </div>
          </div>
        </div>
  
        <!-- Botón: Editar -->
        <div class="mt-8">
          <BaseButton
            class="w-full"
            variant="primary"
            size="md"
            @click="handleEdit"
          >
            Editar asistente
          </BaseButton>
        </div>
      </div>

      <!-- Modal de Felicitaciones -->
      <CongratulationsModal :visible="showModal" />
    </div>
  </template>
  
  <script>
  import BaseInput from "@/components/ui/BaseInput.vue";
  import BaseButton from "@/components/ui/BaseButton.vue";
  import BaseTextArea from "@/components/ui/BaseTextArea.vue";
  import BaseFileUploader from "@/components/ui/BaseFileUploader.vue";
  import CongratulationsModal from "@/components/ui/CongratulationsModal.vue";
  
  export default {
    components: {
      BaseInput,
      BaseButton,
      BaseTextArea,
      BaseFileUploader,
      CongratulationsModal,
    },
    async created() {
      this.assistantId = this.$route.params.id;
      const assistants = await this.$store.dispatch("assistant/getAllAssistants")
      const assistant = assistants.find(assistant => assistant.id === this.assistantId)
      this.form.name = assistant.name
      this.form.tone = assistant.tone
      this.form.description = assistant.description
      this.form.brand = assistant.brand
      this.form.training = assistant.training
      this.form.knowledgeBase = assistant.knowledgeBase
    },
    data() {
      return {
        errors: {}, // Objeto para manejar errores
        assistantId: '',
        form: {
          name:  "",
          tone:  "",
          description:  "",
          brand:  "",
          training:  "",
          knowledgeBase: null,
        },
        isLoading: false,
        showModal: false, // Estado del modal
        loading: true,
      };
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
      async handleEdit() {
        if (!this.isLoading) {
          if (!this.validateForm()) {
          return;
          }
          this.isLoading = true;
          await this.$store.dispatch("assistant/editAssistant", {
            id: this.assistantId,
            ...this.form
          });
          this.$router.push(`/assistant`)
          this.isLoading = false;
        }
      },
    },
  };
  </script>
  
  <style scoped>
@media (max-width: 768px) {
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

  </style>
  