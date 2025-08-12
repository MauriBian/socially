<template>
    <div class="main-container flex flex-col items-center justify-center">
      <!-- Contenedor de opciones de configuración -->
      <div class="config-container w-full flex flex-col items-center">
        <div class="grid-container grid grid-cols-1 gap-6 px-8 py-8 sm:grid-cols-2 lg:grid-cols-3">

            <!-- Card: Conectar con MercadoLibre -->
            <div v-for="(card, index) in cards" 
                 :key="card.id"
                 class="relative"
                 :class="{'tutorial-highlight': currentStep === index && showTutorial}">
              <Card
                :icon="card.icon"
                :title="card.title"
                :assistantColor="getCardColor(index)"
                :staticMessage="card.staticMessage"
                :isBeta="card.isBeta"
                :cardAction="getCardAction(index)"
                :channels="[]"
                :disabled="showTutorial && currentStep !== index"
              />
              <TutorialTooltip 
                v-if="showTutorial && currentStep === index"
                :step="index + 1"
                :total="cards.length"
                :message="card.message"
                @next="nextStep"
                @prev="prevStep"
                @close="closeTutorial"
              />
            </div>

            <Card
              icon="bx bx-tachometer"
              title="Mis métricas"
              assistantColor="#ffe7f6"
              :disabled="true"
              staticMessage="Consultá las métricas de tus publicaciones y tomá mejores decisiones."
              :cardAction="viewMetrics"
              :channels="[]"
            />

            <Card
              icon="bx bx-pencil"
              title="Editar productos"
              assistantColor="#E2F0FF"
              :disabled="true"
              staticMessage="Edita y gestioná tus productos de forma rápida y sencilla."
              :cardAction="viewMetrics"
              :channels="[]"
            />
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import Card from "../components/ui/Card.vue";
  import TutorialTooltip from "../components/TutorialTooltip.vue";
  
  export default {
    components: {
      Card,
      TutorialTooltip
    },
    data() {
      return {
        assistantId: '',
        assistant: null,
        showTutorial: true,
        currentStep: 0,
        cards: [
          {
            id: 0,
            icon: "bx bx-bot",
            title: "Configurar asistente",
            message: "Configura tu asistente de mercado libre para que pueda responder preguntas. Podes elegir respuestas automáticas, personalizadas o incluso que responda sobre stock, competencia o precios.",
            staticMessage: "Configurá tu asistente con inteligencia artificial y respondé más rápido a tus clientes."
          },
          
          {
            id: 1,
            icon: "bx bx-user-voice",
            title: "Simular respuestas",
            message: "Probá cómo responde el asistente antes de activarlo. Podés hacer preguntas de prueba. ",
            staticMessage: "Simulá las preguntas que te hacen tus clientes para ver cómo el asistente te puede ayudar."
          },
          {
            id: 2,
            icon: "bx bx-link",
            title: "Conectar MercadoLibre",
            message: "Para comenzar a automatizar tus respuestas, necesitás conectar tu cuenta de MercadoLibre. Seguí los pasos y listo!",
            staticMessage: "Conectá tu cuenta de MercadoLibre para comenzar a automatizar tus respuestas."
          },
          {
            id: 3,
            icon: "bx bx-store-alt",
            title: "Publicar productos",
            message: "Creá y gestioná tus publicaciones de forma rápida con ayuda de la IA.",
            staticMessage: "Creá y gestioná tus publicaciones de forma rápida con ayuda de la IA.",
            isBeta: true
          },
          {
            id: 4,
            icon: "bx bx-message-dots",
            title: "Ver preguntas",
            message: "Acá podés ver todas las preguntas y respuestas de tus productos.",
            staticMessage: "Revisá todas las preguntas y respuestas de tus productos."
          }
        ]
      };
    },

    methods: {
      setupResponses() {
        this.$router.push({ path: "/mercadolibre/responses" });
      },
      configAssistant() {
        this.$router.push({ path: "/mercadolibre/config" });
      },
      publishProducts() {
        this.$router.push({ path: "/mercadolibre/publish"});
      },
      editProducts() {
        this.$router.push({ path: "/mercadolibre/edit" });
      },
      viewMetrics() {
        this.$router.push({ path: "/mercadolibre/metrics" });
      },
      connectMercadoLibre() {
        this.$router.push({ path: "/mercadolibre/connect" });
      },
      viewQuestions() {
        this.$router.push({ path: "/mercadolibre/questions" });
      },
      nextStep() {
        if (this.currentStep < this.cards.length - 1) {
          this.currentStep++;
        }
      },
      prevStep() {
        if (this.currentStep > 0) {
          this.currentStep--;
        }
      },
      closeTutorial() {
        this.showTutorial = false;
        localStorage.setItem('mlTutorialSeen', 'true');
      },
      getCardColor(index) {
        // Colores pasteles para cada card
        const colors = {
          0: '#FFE2E2', // Rosa suave
          1: '#E2F0FF', // Azul suave
          2: '#FFF4E2', // Amarillo suave
          3: '#E2FFE9', // Verde suave
          4: '#F4E2FF', // Violeta suave
          5: '#FFE8D6',  // Naranja suave,
        };
        return colors[index] || '#F5F5F5'; // Gris suave por defecto
      },
      getCardAction(index) {
        // Implementa la lógica para obtener la acción de la card según el índice
        return this.getCardActionByIndex(index);
      },
      getCardActionByIndex(index) {
        // Implementa la lógica para obtener la acción de la card según el índice
        switch (index) {
          case 0:
            return this.configAssistant;
          case 1:
            return this.setupResponses;
          case 2:
            return this.connectMercadoLibre;
          case 3:
            return this.publishProducts;
          case 4:
            return this.viewQuestions;
          default:
            return null;
        }
      }
    },
    created() {
      this.showTutorial = !localStorage.getItem('mlTutorialSeen');
    }
  };
  </script>
  
  <style scoped>
  .tutorial-highlight {
    position: relative;
    z-index: 20;
  }
  
  .tutorial-highlight::before {
    content: '';
    position: absolute;
    inset: -8px;
    border: 2px solid #3B82F6;
    border-radius: 1rem;
    background: rgba(59, 130, 246, 0.05);
    animation: pulse 2s infinite;
    z-index: -1;
  }
  
  @keyframes pulse {
    0%, 100% {
      box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
    }
    50% {
      box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
    }
  }
  
  /* Asegurar que las cards no resaltadas se vean atenuadas */
  .grid-container:has(.tutorial-highlight) > div:not(.tutorial-highlight) {
    opacity: 0.5;
    pointer-events: none;
    transition: opacity 0.3s ease;
  }

  @media (min-width: 1024px) {
    /* Estilo para el contenedor principal */
    .main-container {
      width: 100%;
      height: 100%;
      padding-bottom: 4rem; /* Ajusta según la altura de la barra */
    }
    
    /* Estilo para las cards */
    .grid-container {
      width: 90%;
    }
    
    /* Estilos generales */
    .config-container {
      max-height: calc(100vh - 80px); /* Ajusta el alto según la pantalla */
      overflow-y: auto;
    }
  }
  
  @media (max-width: 768px) {
    .main-container {
      height: 100%;
      padding-bottom: 5rem; /* Mayor margen para la vista móvil */
    }
    
  }

  /* Agregar transición suave al color */
  .card {
    transition: background-color 0.3s ease;
  }
  </style>
  