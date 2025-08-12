<template>
    <div class="p-8 main-container">
    <!-- Header con información del asistente -->
    <div class="mb-8 border-b-2 border-black">
      <div class="px-6 py-4">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold mb-2">Simulador de Respuestas</h1>
            <p class="text-gray-600">
              Asistente actual: 
              <span v-if="mlChannel?.config?.selectedAssistant" class="font-medium text-blue-600">
                {{ getAssistantName }}
              </span>
              <span v-else class="text-yellow-600">
                No tenés ningún asistente vinculado
              </span>
            </p>
          </div>
          <div v-if="mlChannel?.isActive && mlChannel?.config?.selectedAssistant" class="flex items-center">
            <span class="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800">
              <div class="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Asistente Activo
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Alerta solo si no está activo el canal -->
    <div v-if="!mlChannel?.isActive" 
         class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
      <div class="flex">
        <div class="flex-shrink-0">
          <i class="bx bx-error text-yellow-400 text-xl"></i>
        </div>
        <div class="ml-3">
          <p class="text-sm text-yellow-700">
            Tu cuenta de MercadoLibre no está conectada o está desactivada. 
            <router-link to="/mercadolibre/config" class="font-medium underline text-yellow-700 hover:text-yellow-600">
              Hacé click acá para configurarla
            </router-link>.
          </p>
        </div>
      </div>
    </div>
    <!-- Banner de advertencia -->
    <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
      <div class="flex items-center">
        <div class="flex-shrink-0">
          <i class="fas fa-exclamation-triangle text-yellow-400"></i>
        </div>
        <div class="ml-3">
          <p class="text-sm text-yellow-700">
            <strong>Modo simulación:</strong> Este es un producto de ejemplo para pruebas. No existe en MercadoLibre.
          </p>
        </div>
      </div>
    </div>

    <!-- Título del producto siempre visible -->
    <div class="bg-gray-50 p-4 rounded-lg mb-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <i class="fas fa-tag text-blue-500"></i>
          <span class="text-gray-600">Producto de ejemplo:</span>
          <span class="font-medium">{{ product.title }}</span>
        </div>
        <button 
          @click="showProduct = !showProduct"
          class="text-blue-600 hover:text-blue-800 text-sm flex items-center"
        >
          <i :class="['fas', showProduct ? 'fa-eye-slash' : 'fa-eye', 'mr-1']"></i>
          {{ showProduct ? 'Ocultar detalles' : 'Ver detalles' }}
        </button>
      </div>
    </div>

    <!-- Detalles del producto (expandible) -->
    <div v-if="showProduct" class="bg-white rounded-lg shadow mb-8">
      <div class="border-b p-4">
        <div class="flex justify-between mb-2">
          <HelpButton
            message="Podés editar los detalles del producto haciendo click en 'Editar producto'. Esto te permitirá probar cómo responde el asistente con diferentes configuraciones de producto."
            variant="info"
          />
          <button 
            @click="isEditing = !isEditing"
            class="text-blue-600 hover:text-blue-800 text-sm flex items-center"
          >
            <i class="fas fa-edit mr-1"></i>
            {{ isEditing ? 'Guardar' : 'Editar producto' }}
          </button>
        </div>
        <div class="flex items-start space-x-4">
          <div class="w-32 h-32 bg-gray-100 rounded-lg flex-shrink-0">
            <img 
              :src="product.image" 
              :alt="product.title"
              class="w-full h-full object-cover rounded-lg"
            />
          </div>
          <div class="flex-1">
            <div class="flex items-center space-x-2">
              <span class="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded">MÁS VENDIDO</span>
              <span class="text-xs text-gray-500">
                <template v-if="isEditing">
                  <input 
                    v-model="product.soldCount" 
                    type="number" 
                    class="w-16 border rounded px-1"
                  > vendidos
                </template>
                <template v-else>
                  {{ product.soldCount }} vendidos
                </template>
              </span>
            </div>
            <h2 class="text-xl font-medium mt-2">
              <template v-if="isEditing">
                <input 
                  v-model="product.title" 
                  class="w-full border rounded px-2 py-1"
                >
              </template>
              <template v-else>
                {{ product.title }}
              </template>
            </h2>
            <div class="mt-2">
              <template v-if="isEditing">
                <div class="flex items-center space-x-2">
                  <span>$</span>
                  <input 
                    v-model="product.price" 
                    type="number" 
                    class="w-32 border rounded px-2"
                  >
                </div>
                <div class="flex items-center space-x-2 mt-1">
                  <span>Cuotas:</span>
                  <input 
                    v-model="product.installments" 
                    type="number" 
                    class="w-16 border rounded px-2"
                  >
                </div>
              </template>
              <template v-else>
                <span class="text-2xl font-semibold">$ {{ formatPrice(product.price) }}</span>
                <p class="text-green-600 text-sm">
                  en {{ product.installments }}x $ {{ formatPrice(product.price / product.installments) }}
                </p>
              </template>
            </div>
            <div class="mt-2 flex items-center space-x-4 text-sm text-gray-600">
              <span class="flex items-center">
                <i class="fas fa-truck text-green-500 mr-1"></i>
                <template v-if="isEditing">
                  <select v-model="product.shipping" class="border rounded px-2">
                    <option value="free">Envío gratis</option>
                    <option value="paid">Envío pago</option>
                  </select>
                </template>
                <template v-else>
                  {{ product.shipping === 'free' ? 'Envío gratis' : 'Envío pago' }}
                </template>
              </span>
              <span class="flex items-center">
                <i class="fas fa-shield-alt text-green-500 mr-1"></i>
                <template v-if="isEditing">
                  <input 
                    v-model="product.warranty" 
                    class="w-24 border rounded px-2"
                  > meses
                </template>
                <template v-else>
                  Garantía {{ product.warranty }} meses
                </template>
              </span>
            </div>
            <div class="mt-4 border-t pt-4">
              <div class="flex items-center space-x-2 mb-2">
                <i class="fas fa-box text-green-500"></i>
                <span class="text-sm">
                  <template v-if="isEditing">
                    <input 
                      v-model="product.stock" 
                      type="number" 
                      class="w-20 border rounded px-2"
                    > unidades disponibles
                  </template>
                  <template v-else>
                    {{ product.stock }} unidades disponibles
                  </template>
                </span>
              </div>
            </div>

            <div class="mt-4">
              <h3 class="text-sm font-semibold mb-2">Características:</h3>
              <div class="space-y-2">
                <template v-if="isEditing">
                  <div v-for="(char, index) in product.characteristics" :key="index" class="flex space-x-2">
                    <input 
                      v-model="char.key" 
                      class="w-1/3 border rounded px-2 text-sm"
                      placeholder="Característica"
                    >
                    <input 
                      v-model="char.value" 
                      class="w-2/3 border rounded px-2 text-sm"
                      placeholder="Valor"
                    >
                    <button @click="removeCharacteristic(index)" class="text-red-500">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                  <button 
                    @click="addCharacteristic" 
                    class="text-blue-600 text-sm flex items-center mt-2"
                  >
                    <i class="fas fa-plus mr-1"></i>
                    Agregar característica
                  </button>
                </template>
                <template v-else>
                  <div v-for="char in product.characteristics" :key="char.key" class="text-sm">
                    <span class="font-medium">{{ char.key }}:</span> {{ char.value }}
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="space-y-6">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-2xl font-bold">Simula las preguntas de tus clientes</h2>
        <button 
          @click="resetConversation"
          class="bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded-lg flex items-center font-medium transition-colors"
        >
          <i class="fas fa-trash-alt mr-2"></i>
          Eliminar preguntas
        </button>
      </div>

      <div>
        <h3 class="font-semibold mb-2">Preguntas frecuentes sobre el producto</h3>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="(tag, index) in tags"
              :key="index"
            class="bg-blue-100 text-blue-600 px-4 py-2 rounded hover:bg-blue-200 transition-colors"
            @click="generateQuestionFromTag(tag)"
            >
              {{ tag }}
            </button>
          </div>
        </div>
  
      <div class="flex items-center gap-4">
        <div class="flex-1 relative">
          <input
            v-model="question"
            type="text"
            class="w-full border border-gray-300 rounded px-4 py-2 focus:ring focus:ring-blue-300"
            placeholder="Escribí tu pregunta..."
            ref="questionInput"
            @keyup.enter="submitQuestion"
            :disabled="!canAskQuestions || isLoading"
          />
          <p v-if="error" class="absolute -bottom-6 left-0 text-red-500 text-sm">
            {{ error }}
          </p>
        </div>
        <button 
          @click="submitQuestion" 
          class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          :disabled="!canAskQuestions || isLoading"
        >
          <span v-if="isLoading">Procesando...</span>
          <span v-else>Preguntar</span>
        </button>
        </div>
  
      <div class="space-y-4 mt-8">
        <div v-if="lastTenQuestions.length > 0">
          <div v-for="(qa, index) in lastTenQuestions" :key="index" class="p-4">
            <p class="font-medium">{{ qa.question }}</p>
            <p class="text-gray-600 ml-4 mt-1">
              → 
              <span v-if="index === 0 && isLoading" class="typing-container">
                <span v-if="!currentAnswer" class="loading-dots">
                  <span class="dot"></span>
                  <span class="dot"></span>
                  <span class="dot"></span>
                </span>
                <span v-else v-html="formattedCurrentAnswer" class="fade-in"></span>
              </span>
              <span v-else>{{ qa.answer }}</span>
            </p>
          </div>
        </div>
        <div v-else class="text-center text-gray-500 py-8">
          <p>Aún no hay preguntas. ¡Sé el primero en preguntar!</p>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
import HelpButton from '@/components/ui/HelpButton.vue';

  export default {
  components: {
    HelpButton
  },
    data() {
      return {
      mlChannel: null,
        tags: [
        "Precio y cuotas",
        "Envío",
          "Garantía",
        "Stock disponible",
        "Características",
      ],
      tagQuestions: {
        "Precio y cuotas": "¿En cuántas cuotas puedo pagar y cuál sería el valor de cada cuota?",
        "Envío": "¿El envío de  es gratis? ¿Cuánto tarda en llegar?",
        "Garantía": "¿Cuánto tiempo de garantía tiene?",
        "Stock disponible": "¿Tienen stock disponible?",
        "Características": "¿Me podés dar más detalles sobre las características?"
      },
        question: "",
      questions: [],
      assistants: [],
      isLoading: false,
      error: null,
      currentAnswer: '',
      isEditing: false,
      product: {
        image: 'https://http2.mlstatic.com/D_NQ_NP_2X_dummy.jpg',
        title: 'Smart TV Samsung Series 7 LED 4K 50" (2023)',
        price: 299999,
        installments: 12,
        soldCount: 150,
        shipping: 'free',
        warranty: 12,
        stock: 25,
        characteristics: [
          { key: "Material", value: "Mesh transpirable" },
          { key: "Suela", value: "Goma antideslizante" },
          { key: "Uso recomendado", value: "Running/Jogging" }
        ]
      },
      showProduct: false,
      conversationId: null,
    };
  },
  async created() {
    this.conversationId = localStorage.getItem('mlConversationId') || this.generateConversationId();
    await this.loadConfig();
    await this.loadSimulatedQuestions();
    await this.loadSampleProduct();
    this.$store.subscribe((mutation, state) => {
      if (mutation.type === 'assistant/UPDATE_CURRENT_ANSWER') {
        this.currentAnswer = mutation.payload;
      }
    });
    this.initConversation();
  },
  computed: {
    getAssistantName() {
      return this.assistants.find(a => a.id === this.mlChannel?.config?.selectedAssistant)?.name || 'Asistente no encontrado';
    },
    canAskQuestions() {
      return this.mlChannel?.config?.selectedAssistant;
    },
    formattedCurrentAnswer() {
      if (!this.currentAnswer) return '';
      return this.currentAnswer
        .replace(/\n/g, '<br>')
        .split('')
        .map((char, i) => {
          // Agregar clases especiales para espacios y puntuación
          const isSpace = char === ' ';
          const isPunctuation = /[.,!?]/.test(char);
          const delay = i * 30; // Aumentar delay para que sea más notorio
          
          return `<span 
            style="animation-delay: ${delay}ms"
            class="${isSpace ? 'space' : ''} ${isPunctuation ? 'punctuation' : ''}"
          >${char}</span>`;
        })
        .join('');
    },
    lastTenQuestions() {
      return this.questions.slice(0, 10);
    }
    },
    methods: {
    async loadConfig() {
      try {
        const mlConfig = await this.$store.dispatch('channel/getMercadoLibreConfig');
        if (mlConfig) {
          this.mlChannel = mlConfig;
        }
        await this.$store.dispatch("assistant/getAllAssistants");
        this.assistants = this.$store.getters["assistant/getAssistants"];
      } catch (error) {
        console.error('Error al cargar la configuración:', error);
      }
    },
    async loadBots() {
      try {
        await this.$store.dispatch("assistant/getAllAssistants");
        this.assistants = this.$store.getters["assistant/getAssistants"];
      } catch (error) {
        console.error('Error al cargar los asistentes:', error)
      }
    },
    formatPrice(price) {
      return new Intl.NumberFormat('es-AR').format(price);
    },
    generateQuestionFromTag(tag) {
      const question = this.tagQuestions[tag];
      if (question) {
        const customizedQuestion = question
          .replace(/{producto}/g, this.product.title)
          .replace(/{precio}/g, `$${this.formatPrice(this.product.price)}`);
        
        this.question = customizedQuestion;
        this.$nextTick(() => {
          this.$refs.questionInput?.focus();
        });
      }
    },
    async loadSimulatedQuestions() {
      try {
        const assistantId = this.mlChannel?.config?.selectedAssistant;
        if (!assistantId) return;

        const questions = await this.$store.dispatch('assistant/getSimulatedQuestions', {
          assistantId,
          conversationId: this.conversationId
        });
        
        this.questions = questions.sort((a, b) => 
          new Date(b.timestamp) - new Date(a.timestamp)
        );
      } catch (error) {
        console.error('Error loading simulated questions:', error);
      }
    },
    async submitQuestion() {
      if (!this.question.trim()) return;
      
      this.isLoading = true;
      this.currentAnswer = '';
      try {
        const assistantId = this.mlChannel?.config?.selectedAssistant;
        if (!assistantId) {
          throw new Error('No hay un asistente seleccionado');
        }

        // Preparar payload con información del producto si está visible
        const payload = {
          assistantId,
          question: this.question,
          username: 'Usuario',
          isSimulated: true,
          productContext: this.product,
          conversationId: this.conversationId
        };

        console.log(payload)

          this.questions.unshift({
            question: this.question,
            answer: '',
            timestamp: new Date()
          });

        const response = await this.$store.dispatch('assistant/sendMercadoLibreAnswer', payload);

        if (response.success) {
          this.questions[0].answer = response.data.answer;
          this.question = "";
          this.error = null;
        }
      } catch (error) {
        console.error('Error al enviar pregunta:', error);
        this.error = error.message || 'Error al procesar la pregunta';
        this.questions.shift();
      } finally {
        this.isLoading = false;
        setTimeout(() => {
          this.currentAnswer = '';
        }, 500);
      }
    },
    async loadSampleProduct() {
      try {
        const assistantId = this.mlChannel?.config?.selectedAssistant;
        if (!assistantId) return;

        const sampleProduct = await this.$store.dispatch('assistant/getSampleProduct', assistantId);
        this.product = sampleProduct;
      } catch (error) {
        console.error('Error loading sample product:', error);
        // Mantener el producto por defecto si hay error
      }
    },
    addCharacteristic() {
      this.product.characteristics.push({ key: '', value: '' });
    },
    removeCharacteristic(index) {
      this.product.characteristics.splice(index, 1);
    },
    initConversation() {
      // Recuperar conversationId del localStorage o crear uno nuevo
      this.conversationId = localStorage.getItem('mlConversationId') || this.generateConversationId();
      localStorage.setItem('mlConversationId', this.conversationId);
    },
    generateConversationId() {
      return 'conv_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    },
    resetConversation() {
      // Agregar una pequeña animación al eliminar
      this.questions = this.questions.map(q => ({ ...q, fadeOut: true }));
      setTimeout(() => {
        this.conversationId = this.generateConversationId();
        localStorage.setItem('mlConversationId', this.conversationId);
        this.questions = [];
        this.currentAnswer = '';
        this.error = null;
      }, 300);
      },
    },
  };
  </script>
  
  <style scoped>
.p-8 {
  max-width: 1200px;
  margin: 0 auto;
}

/* Sombra sutil para el header */
.bg-gray-50 {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* Efecto hover suave para los botones */
.transition-colors {
  transition: all 0.2s ease-in-out;
}

button:active {
  transform: scale(0.98);
}

.typing-container {
  display: inline-block;
  min-height: 1.2em;
}

.loading-dots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
}

.dot {
  width: 6px;
  height: 6px;
  background-color: #3B82F6;
  border-radius: 50%;
  display: inline-block;
  animation: pulse 1.4s infinite ease-in-out;
}

.dot:nth-child(2) {
  animation-delay: 0.2s;
}

.dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.2);
    opacity: 1;
  }
}

/* Mejorar la transición cuando llega la respuesta */
.fade-in {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Efecto de texto apareciendo gradualmente */
.fade-in span {
  opacity: 0;
  animation: fadeInChar 0.02s forwards;
  display: inline-block;
  transform-origin: bottom;
}

@keyframes fadeInChar {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Nuevos estilos para el producto */
.product-card {
  transition: transform 0.2s;
}

.product-card:hover {
  transform: translateY(-2px);
}

/* Estilos para los inputs en modo edición */
input, select {
  background-color: white;
  transition: border-color 0.2s;
}

input:focus, select:focus {
  outline: none;
  border-color: #3B82F6;
  ring: 2px;
  ring-color: #93C5FD;
}

/* Agregar transición suave para el botón */
.transition-colors {
  transition: all 0.2s ease-in-out;
}

/* Efecto hover más pronunciado */
.bg-red-100:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

/* Efecto al hacer click */
.bg-red-100:active {
  transform: translateY(1px);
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
  