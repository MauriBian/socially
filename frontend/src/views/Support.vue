<template>
    <div class="support-screen flex items-center justify-center p-6">
      <div class="card-support bg-white rounded-lg shadow-lg p-8 text-center max-w-lg w-full border-2 border-black">
        <i class="bx bx-help-circle text-6xl text-blue-400 mb-4"></i>
        <h1 class="text-2xl font-bold text-gray-800 mb-4">¿Necesitás ayuda?</h1>
        <p class="text-gray-600 mb-6">
          Estamos aquí para acompañarte. Contanos cómo.
        </p>
        <div class="bg-gray-100 p-4 rounded-md mb-6">
          <textarea
            v-model="editableIssue"
            class="w-full p-3 rounded-md border border-gray-300 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="5"
            placeholder="Escribí tu mensaje..."
          ></textarea>
        </div>
        <div class="flex flex-col gap-4">
          <button
            class="flex items-center justify-center gap-3 w-full bg-blue-300 text-blue-900 py-3 px-4 rounded-lg shadow hover:bg-blue-400 transition"
            @click="sendEmail"
          >
            <i class="bx bx-envelope text-2xl"></i>
            Enviar correo electrónico
          </button>
          <button
            class="flex items-center justify-center gap-3 w-full bg-green-300 text-green-900 py-3 px-4 rounded-lg shadow hover:bg-green-400 transition"
            @click="openWhatsApp"
          >
            <i class="bx bxl-whatsapp text-2xl"></i>
            Contactar por WhatsApp
          </button>
          <button
            class="flex items-center justify-center gap-3 w-full bg-yellow-300 text-yellow-900 py-3 px-4 rounded-lg shadow hover:bg-yellow-400 transition"
            @click="scheduleMeeting"
          >
            <i class="bx bx-calendar text-2xl"></i>
            Agendar una reunión
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    props: {
      issue: {
        type: String,
        required: true, // Recibe el problema inicial del cliente
      },
    },
    data() {
      return {
        editableIssue: '', // Copia editable del problema
      };
    },
    methods: {
      sendEmail() {
        const subject = encodeURIComponent("Soporte: " + this.editableIssue);
        const body = encodeURIComponent(
          `Hola equipo de soporte,\n\nTengo el siguiente problema:\n${this.editableIssue}\n\nPor favor, ayúdenme a resolverlo.\nGracias.`
        );
        window.location.href = `mailto:contacto@socially.lat?subject=${subject}&body=${body}`;
      },
      openWhatsApp() {
        const message = encodeURIComponent(
          `Hola, tengo el siguiente problema:\n${this.editableIssue}\n¿Podrían ayudarme?`
        );
        const whatsappNumber = "549123456789"; // Cambia por el número de tu empresa
        window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
      },
      scheduleMeeting() {
        // Puedes integrar con una herramienta como Calendly o Google Calendar
        const encodedMessage = encodeURIComponent(this.editableIssue);
        const calendarUrl = `https://calendly.com/hola-socially/charla-con-socially`;
        window.location.href = calendarUrl;
      },
    },
  };
  </script>
  
  <style scoped>
  @media (min-width: 1024px) {
    .support-screen {
    min-height: calc(100vh - 200px);
  }
  
  textarea {
    font-size: 1rem;
    line-height: 1.5;
  }
  
  i {
    animation: pop-in 0.5s ease-out;
  }
  
  @keyframes pop-in {
    0% {
      transform: scale(0);
      opacity: 0;
    }
    80% {
      transform: scale(1.2);
      opacity: 1;
    }
    100% {
      transform: scale(1);
    }
  }
  
  button {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  }
  
  @media (max-width: 768px) {
    .support-screen {
      flex-direction: column;
      padding-bottom: 8vh;
    }

    textarea {
    font-size: 1rem;
    line-height: 1.5;
  }
  
  i {
    animation: pop-in 0.5s ease-out;
  }
  
  @keyframes pop-in {
    0% {
      transform: scale(0);
      opacity: 0;
    }
    80% {
      transform: scale(1.2);
      opacity: 1;
    }
    100% {
      transform: scale(1);
    }
  }
  
  button {
    display: flex;
    align-items: center;
    justify-content: center;
  }

    .card-support {
      margin-bottom: 6vh;
    }
  }
  
  </style>
  