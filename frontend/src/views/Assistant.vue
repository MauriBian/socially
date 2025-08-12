<template>
  <div class="flex flex-col main-container">
    <!-- Loading State -->
    <template v-if="loading">
      <!-- Header Skeleton -->
      <div class="w-full p-4">
        <div class="max-w-7xl mx-auto mb-8">
          <div class="flex justify-between items-center">
            <div class="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
            <div class="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
          </div>
        </div>

        <!-- Grid de Asistentes Skeleton -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <!-- Card de Crear Asistente Skeleton -->
          <div class="border-2 border-gray-200 rounded-lg p-6 animate-pulse">
            <div class="flex flex-col items-center text-center">
              <div class="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
              <div class="h-6 bg-gray-200 rounded w-48 mb-3"></div>
              <div class="h-4 bg-gray-200 rounded w-64 mb-6"></div>
              <div class="h-10 bg-gray-200 rounded w-40"></div>
            </div>
          </div>

          <!-- Cards de Asistentes Skeleton -->
          <div v-for="i in 2" :key="i" class="border-2 border-gray-200 rounded-lg p-6 animate-pulse">
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center space-x-3">
                <div class="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div>
                  <div class="h-5 bg-gray-200 rounded w-32 mb-2"></div>
                  <div class="h-4 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
              <div class="w-8 h-8 bg-gray-200 rounded"></div>
            </div>
            <div class="space-y-2 mb-4">
              <div class="h-4 bg-gray-200 rounded w-full"></div>
              <div class="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
            <div class="flex justify-between items-center">
              <div class="h-8 bg-gray-200 rounded w-24"></div>
              <div class="h-8 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Contenido Real -->
    <template v-else>
      <!-- Mostrar el modal de carga si isLoading es true -->
      <LoadingModal v-if="isLoading" />

      <div v-if="assistants.length > 0" class="flex mt-10 w-full items-center px-8">
        <!-- Botón para crear nuevo asistente -->
        <BaseButton
          class="ml-auto"
          variant="primary"
          size="md"
          @click="createAssistant"
        >
          Crear Asistente
        </BaseButton>
      </div>

      <div v-if="assistants.length <= 0 && !showAssistants" class="flex flex-col items-center justify-center card-container">
        <!-- Uso del componente EmptyStateCard -->
        <EmptyStateCard
          icon="bx bx-bot"
          title="¡No tenés asistentes creados!"
          message="¿Qué estás esperando? Creá un nuevo asistente, automatizá y ahorrá mucho tiempo"
          buttonText="Crear asistente"
          :buttonAction="createAssistant"
        />
      </div>
      <div v-else class="assistants-container mt-6 w-full flex flex-col items-center">
        <div class="grid-container grid grid-cols-1 gap-6 px-8 py-8 sm:grid-cols-2 lg:grid-cols-3">
          <Card
            v-for="(assistant, index) in assistants"
            icon="bx bx-bot"
            :key="index"
            :title="assistant.name"
            :assistantColor="assistant.color"
            :message="assistant.description"
            buttonText="Editar"
            :buttonAction="() => editAssistant(assistant)"
            :cardAction="() => configAssistant(assistant)"
            :infoItems="{
              tone: assistant.tone,
              brand: assistant.brand,
              description: assistant.description,
              knowledgeBase: assistant.knowledgeBase,
            }"
            :deleteAction="() => confirmDeleteAssistant(assistant)"
            :isLinkedToMercadoLibre="isAssistantLinkedToML(assistant.id)"
          />
        </div>
      </div>

      <!-- Modal de confirmación -->
      <div 
        v-if="showDeleteModal" 
        class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
      >
        <ModalConfirmation
          :visible="showDeleteModal"
          title="¿Estás seguro?"
          :message="'Estas a punto de eliminar el asistente de manera permanente. '"
          :highlight="assistantToDelete ? assistantToDelete.name : ''"
          :onCancel="cancelDelete"
          :onConfirm="deleteAssistantConfirmed"
        />
      </div>
    </template>
  </div>
</template>


<script>
import EmptyStateCard from "../components/ui/EmptyStateCard.vue";
import Card from "../components/ui/Card.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import ModalConfirmation from "@/components/ui/ModalConfirmation.vue";
import LoadingModal from "@/components/ui/LoadingModal.vue";

export default {
  components: {
    EmptyStateCard,
    Card,
    BaseButton,
    ModalConfirmation,
    LoadingModal
  },
  data() {
    return {
      assistants: [],
      isLoading: false,
      showAssistants: false,
      showDeleteModal: false, // Controla la visibilidad del modal
      assistantToDelete: null, // Almacena el asistente a eliminar
      mlChannel: null,
      loading: true,
    };
  },
  async created() {
    try {
      await Promise.all([
        this.$store.dispatch('assistant/getAllAssistants')
      ]);
      
      this.assistants = this.$store.getters['assistant/getAssistants'];
      console.log(this.assistants)
    } catch (error) {
      console.error('Error loading assistants:', error);
    } finally {
      this.loading = false;
    }
    if (this.assistants.length > 0) {
      this.showAssistants = true;
    }
    await this.loadConfig();
  },
  methods: {
    createAssistant() {
      this.$router.push({ 
        name: 'Crear asistente'
      });
    },
    async loadConfig() {
      try {
        const mlConfig = await this.$store.dispatch('channel/getMercadoLibreConfig');
      if (mlConfig) {
          this.mlChannel = mlConfig;
        }
      } catch (error) {
        console.error('Error al cargar la configuración:', error);
      }
    },
    configAssistant(assistant) {
      this.$router.push({ path: `/assistant/config/${assistant.id}` });
    },
    editAssistant(assistant) {
      this.$router.push({ path: `/assistant/edit/${assistant.id}` });
    },
    confirmDeleteAssistant(assistant) {
      this.assistantToDelete = assistant; // Almacena el asistente a eliminar
      this.showDeleteModal = true; // Muestra el modal
    },
    cancelDelete() {
      this.showDeleteModal = false; // Oculta el modal
      this.assistantToDelete = null; // Resetea el asistente a eliminar
    },
    async deleteAssistantConfirmed() {
      try {
        this.isLoading = true;
        this.showDeleteModal = false; // Oculta el modal
        await this.$store.dispatch("assistant/deleteAssistant", this.assistantToDelete);
        await this.$store.dispatch("assistant/getAllAssistants");
        this.assistants = this.$store.getters["assistant/getAssistants"];
        this.assistantToDelete = null; // Resetea el asistente a eliminar
        this.isLoading = false;

      } catch (error) {
        console.error("Error al eliminar el asistente:", error);
      }
    },
    isAssistantLinkedToML(assistantId) {
      console.log(this.mlChannel)
      return this.mlChannel?.config?.selectedAssistant === assistantId;
    }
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

@media (min-width: 1024px) {
  .card-container {
    min-height: calc(100vh - 200px);
  }

  /* Fondo del modal */
  .fixed {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  /* Contenedor del modal */
  .bg-opacity-50 {
    background-color: rgba(0, 0, 0, 0.5);
  }

  /* Estilo del contenido */
  .w-96 {
    width: 24rem; /* 384px */
  }

  .min-h-screen {
    min-height: 100vh; /* Ocupa toda la altura de la pantalla */
  }

  /* Estilos para la sección de asistentes */
  .assistants-container {
    max-height: calc(100vh - 80px); /* Calcula el alto restante en la pantalla (ajustable según el tamaño de tu menú) */
    overflow-y: auto; /* Permite hacer scroll cuando el contenido excede el tamaño */
  }

  .main-container {
    width: 100%;
    padding-bottom: 4rem; /* Ajusta según la altura de la barra */
  }
}

.grid-container {
  width: 90%;
}

</style>
