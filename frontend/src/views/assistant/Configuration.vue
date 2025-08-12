<template>
    <div class="main-container flex flex-col items-center justify-center">
      <!-- Contenedor de opciones de configuración -->
      <div class="config-container w-full flex flex-col items-center">
        <div class="grid-container grid grid-cols-1 gap-6 px-8 py-8 sm:grid-cols-2 lg:grid-cols-3">
          <!-- Card: Responder mensajes -->
          <Card
            icon="bx bx-message-rounded-dots"
            title="Responder mensajes"
            assistantColor="#78D1C4"
            staticMessage="Conectá tu asistente en tus canales de atención para responder a tus clientes."
            :cardAction="setupResponses"
            :disabled="false"
            :channels="[]"
          />
  
          <!-- Card: Ver conversaciones -->
          <Card
            icon="bx bx-conversation"
            title="Ver conversaciones"
            assistantColor="#FD7899"
            staticMessage="Consultá el historial de interacciones con tus clientes."
            :buttonAction="viewConversations"
            :disabled="true"
            :channels="[]"
          />
  
          <!-- Card: Editar asistente -->
          <Card
            icon="bx bx-edit-alt"
            title="Editar asistente"
            assistantColor="#148B9C"
            staticMessage="Realizá ajustes en la configuración general del asistente."
            :cardAction="editAssistant"
            :channels="[]"
          />
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import Card from "../../components/ui/Card.vue";
  
  export default {
    components: {
      Card,
    },
    data() {
      return {
        assistantId: '',
        assistant: null
      };
    },
    async created() {
      this.assistantId = this.$route.params.id;
      await this.$store.dispatch("assistant/getAllAssistants");
      this.assistant = this.$store.getters["assistant/getAssistants"].find(assistant => assistant.id === this.assistantId);
    },
    methods: {
      setupResponses() {
        this.$router.push({ path: "/assistant/config/responses/" + this.assistantId });
      },
      viewConversations() {
        this.$router.push({ path: "/assistant/conversations" });
      },
      editAssistant() {
        this.$router.push({ path: "/assistant/edit/" + this.assistantId });
      },
    },
  };
  </script>
  
  <style scoped>

  @media (min-width: 1024px) {
    /* Estilo para el contenedor principal */
    .main-container {
      width: 100%;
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
      padding-bottom: 5rem; /* Mayor margen para la vista móvil */
    }
    
  }
  </style>
  