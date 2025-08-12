<template>
    <div class="main-container flex flex-col items-center justify-center">  
      <!-- Contenedor de opciones de configuración -->
      <div class="config-container mt-6 w-full flex flex-col items-center">
        <div class="grid-container grid grid-cols-1 gap-6 px-8 py-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          <!-- Card: Web -->
          <Card
            icon="bx bx-globe"
            title="Web"
            assistantColor="#78D1C4"
            staticMessage="Configura tu asistente para responder mensajes desde tu sitio web."
            :cardAction="setupWeb"
            :channels="[]"
          />
  
          <!-- Card: Instagram -->
          <Card
            icon="bx bxl-instagram"
            title="Instagram"
            assistantColor="#FD7899"
            staticMessage="Configura tu asistente para responder mensajes en Instagram."
            :disabled="true"
            :channels="[]"
          />
  
          <!-- Card: Facebook -->
          <Card
            icon="bx bxl-facebook"
            title="Facebook"
            assistantColor="#148B9C"
            staticMessage="Configura tu asistente para responder mensajes en Facebook."
            :disabled="true"
            :channels="[]"
          />
  
          <!-- Card: WhatsApp -->
          <Card
            icon="bx bxl-whatsapp"
            title="WhatsApp"
            assistantColor="#FDDB88"
            staticMessage="Configura tu asistente para responder mensajes en WhatsApp."
            :disabled="true"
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
        assistantId: "",
        assistant: null,
      };
    },
    async created() {
      this.assistantId = this.$route.params.id;
      await this.$store.dispatch("assistant/getAllAssistants");
      this.assistant = this.$store.getters["assistant/getAssistants"].find(
        (assistant) => assistant.id === this.assistantId
      );
    },
    methods: {
      setupWeb() {
        this.$router.push({ path: "/assistant/config/responses/web/" + this.assistantId });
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
  