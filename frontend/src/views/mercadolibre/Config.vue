<template>
  <div class="p-6">
    <!-- Contenido Real -->
    <div>
      <!-- Título Principal -->
      <div class="flex items-center justify-between mb-6 px-8 py-4 bg-white border-b">
        <div>
          <h1 class="text-2xl font-bold">Configurar Asistente de MercadoLibre</h1>
          <p class="text-sm text-gray-600 mt-1">
            Estado: 
            <span 
              :class="mlChannel?.isActive ? 'text-green-600' : 'text-red-600'"
              class="font-medium"
            >
              {{ mlChannel?.isActive ? 'Activo' : 'Inactivo' }}
            </span>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-sm text-gray-600">{{ mlChannel?.isActive ? 'Desactivar' : 'Activar' }} canal</span>
          <BaseSwitch
            v-model="isChannelActive"
            @change="toggleChannel"
            :disabled="!config.selectedBot"
          />
        </div>
      </div>

      <!-- Selector de Chatbot -->
      <div class="mb-8">
        <ChatbotSelector
          v-model="config.selectedBot"
          :bots="assistants"
          title="¿Qué asistente queres usar?"
          helperText="Este asistente se encargará de responder las preguntas en MercadoLibre usando su personalidad y conocimiento"
          @confirmed="handleAssistantConfirmed"
          @edit="handleAssistantEdit"
        />
      </div>

      <!-- Línea divisoria -->
      <div class="border-b-2 border-black mb-8 opacity-10"></div>

      <!-- Resto de configuraciones (solo visible si hay asistente confirmado) -->
      <div v-if="assistantConfirmed">
        <!-- Resto de configuraciones en grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Columna Izquierda: Respuestas Automáticas (Prioridad Alta) -->
          <div class="space-y-6">
            <!-- Configuraciones de Respuesta -->
            <div class="border-2 border-black rounded-lg p-4">
              <h2 class="text-lg font-semibold mb-4">Respuestas Automáticas</h2>
              <div class="space-y-4">
                <BaseTextArea
                  label="Garantías"
                  v-model="config.sensitiveResponses.warranty"
                  placeholder="Respuesta sobre garantías"
                />
                <BaseTextArea
                  label="Devoluciones"
                  v-model="config.sensitiveResponses.returns"
                  placeholder="Política de devoluciones"
                />
                <BaseTextArea
                  label="Envíos"
                  v-model="config.sensitiveResponses.shipping"
                  placeholder="Información de envíos"
                />
              </div>
            </div>

            <!-- Configuraciones Generales (Menos prominente) -->
            <div class="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div class="flex items-center justify-between mb-4">
                <h2 class="text-base font-medium text-gray-600">Configuraciones Generales</h2>
                <button 
                  class="text-sm text-gray-500 hover:text-black"
                  @click="showGeneralConfig = !showGeneralConfig"
                >
                  {{ showGeneralConfig ? 'Ocultar' : 'Mostrar' }}
                </button>
              </div>
              <div v-if="showGeneralConfig" class="space-y-3">
                <div class="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="showPrices"
                    v-model="config.showPrices"
                    class="h-4 w-4"
                  />
                  <label for="showPrices" class="text-sm">Permitir mencionar precios en las respuestas</label>
                </div>
                
                <div class="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="checkStock"
                    v-model="config.checkStock"
                    class="h-4 w-4"
                  />
                  <label for="checkStock" class="text-sm">Verificar stock antes de responder</label>
                </div>

                <div class="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="blockCompetitive"
                    v-model="config.blockCompetitive"
                    class="h-4 w-4"
                  />
                  <label for="blockCompetitive" class="text-sm">Bloquear preguntas sobre competidores</label>
                </div>
              </div>
            </div>
          </div>

          <!-- Columna Derecha: Instrucciones al Asistente -->
          <div>
            <PredefinedResponses
              v-model="config.keywordResponses"
              title="Instrucciones al Asistente"
              keywordLabel="Instrucción"
              responseLabel="Comportamiento"
              :placeholders="{
                keyword: 'Ej: Ser amable, Ofrecer alternativas, etc.',
                response: 'Ej: Siempre saludar cordialmente y usar emojis, Sugerir productos similares si no hay stock, etc.'
              }"
            />
          </div>
        </div>

        <!-- Botones de Acción (Fixed en la parte inferior) -->
        <div class="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black p-4">
          <div class="max-w-7xl mx-auto flex justify-end space-x-4">
            <BaseButton
              variant="outline"
              size="md"
              @click="$router.push('/mercadolibre')"
            >
              Cancelar
            </BaseButton>
            <BaseButton
              variant="primary"
              size="md"
              @click="saveConfig"
              :disabled="!config.selectedBot"
            >
              Guardar Configuración
            </BaseButton>
          </div>
        </div>
      </div>
      
      <!-- Mensaje cuando no hay asistente confirmado -->
      <div v-else class="text-center text-gray-500 py-8">
        Selecciona y confirma un asistente para continuar con la configuración
      </div>

      <!-- Agregar el modal -->
      <Modal v-if="showConnectModal" @close="showConnectModal = false">
        <div class="text-center p-4">
          <i class="bx bx-link-alt text-5xl text-blue-500 mb-4"></i>
          <h3 class="text-xl font-bold mb-4">Conecta tu cuenta de MercadoLibre</h3>
          <p class="text-gray-600 mb-6">
            Para comenzar a automatizar las respuestas, primero necesitas conectar tu cuenta de MercadoLibre.
          </p>
          <BaseButton
            variant="primary"
            size="md"
            @click="goToConnect"
          >
            Conectar cuenta
          </BaseButton>
        </div>
      </Modal>
    </div>
  </div>
</template>

<script>
import ChatbotSelector from '@/components/ui/ChatbotSelector.vue'
import PredefinedResponses from '@/components/ui/PredefinedResponses.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseTextArea from '@/components/ui/BaseTextArea.vue'
import BaseSwitch from '@/components/ui/BaseSwitch.vue'
import Modal from '@/components/ui/Modal.vue'

export default {
  name: 'MercadoLibreConfig',
  components: {
    ChatbotSelector,
    PredefinedResponses,
    BaseInput,
    BaseButton,
    BaseTextArea,
    BaseSwitch,
    Modal
  },
  data() {
    return {
      isLoading: true,
      showGeneralConfig: false,
      config: {
        selectedBot: '',
        keywordResponses: [
          { 
            keyword: 'Ser cordial', 
            response: 'Siempre saludar amablemente y usar un tono positivo en las respuestas'
          }
        ],
        sensitiveResponses: {
          warranty: '',
          returns: '',
          shipping: ''
        },
        showPrices: false,
        checkStock: true,
        blockCompetitive: true,
      },
      assistants: [],
      showAssistants: false,
      assistantConfirmed: false,
      mlChannel: null,
      isChannelActive: false,
      showConnectModal: false,
    }
  },
  async created() {
    this.isLoading = true;
    try {
      await this.loadBots();
      await this.loadConfig();
      if (this.mlChannel) {
        this.config.sensitiveResponses = this.mlChannel.config.automaticResponses.sensitiveResponses;
        this.config.showPrices = this.mlChannel.config.generalSettings.showPrices;
        this.config.checkStock = this.mlChannel.config.generalSettings.checkStock;
        this.config.blockCompetitive = this.mlChannel.config.generalSettings.blockCompetitive;
        this.config.keywordResponses = this.mlChannel.config.automaticResponses.keywordResponses;
        this.config.selectedBot = this.mlChannel.config.selectedAssistant || '';
      }
    } catch (error) {
      console.error('Error al cargar la configuración:', error);
    } finally {
      this.isLoading = false;
    }
  },
  methods: {
    async loadBots() {
      try {
        this.showAssistants = true;
        await this.$store.dispatch("assistant/getAllAssistants");
        this.assistants = this.$store.getters["assistant/getAssistants"];
        this.showAssistants = false;
      } catch (error) {
        console.error('Error al cargar los asistentes:', error)
      }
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
    async saveConfig() {
      this.isLoading = true;
      try {
        await this.$store.dispatch('channel/updateMercadoLibreConfig', this.config);
        this.$router.push('/mercadolibre');
      } catch (error) {
        console.error('Error al guardar la configuración:', error);
      } finally {
        this.isLoading = false;
      }
    },
    handleAssistantConfirmed(assistantId) {
      this.assistantConfirmed = true;
    },
    handleAssistantEdit() {
      this.assistantConfirmed = false;
    },
    async toggleChannel(value) {
      if (!this.isConnected) {
        this.showConnectModal = true;
        this.isChannelActive = false;
        return;
      }

      try {
        const response = await this.$store.dispatch('channel/toggleMercadoLibreChannel', value);
        if (response.success) {
          this.mlChannel = response.data;
          this.isChannelActive = response.data.isActive;
        }
      } catch (error) {
        console.error('Error al cambiar estado del canal:', error);
        this.isChannelActive = !value;
      }
    },
    goToConnect() {
      this.$router.push('/mercadolibre/connect');
    }
  },
  computed: {
    error() {
      return this.$store.getters['channel/getError'];
    },
    isConnected() {
      return this.mlChannel?.credentials?.accessToken;
    }
  },
  watch: {
    'config.selectedBot': {
      immediate: true,
      handler(newValue) {
        this.assistantConfirmed = !!newValue;
      }
    },
    'mlChannel': {
      immediate: true,
      handler(newChannel) {
        if (newChannel) {
          // Solo actualizar si el valor es diferente
          if (this.isChannelActive !== newChannel.isActive) {
            this.isChannelActive = newChannel.isActive;
          }
        }
      }
    }
  }
}
</script>

<style scoped>
/* Ajuste para el padding inferior debido al botón fijo */
.p-6 {
  padding-bottom: 5rem;
}

/* Transiciones suaves */
.border-2 {
  transition: all 0.3s ease;
}

.border-2:hover {
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* Responsive ajustes */
@media (max-width: 1024px) {
  .grid-cols-2 {
    grid-template-columns: 1fr;
  }
}

/* Animación para el toggle de configuraciones generales */
.space-y-3 {
  transition: all 0.3s ease;
}

/* Animación del skeleton */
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