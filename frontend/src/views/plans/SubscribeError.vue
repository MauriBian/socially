<template>
    <div class="error-screen flex items-center justify-center">
      <div class="bg-white rounded-lg shadow-lg p-8 text-center max-w-md border-2 border-black">
        <i class="bx bx-error text-6xl text-red-500 mb-4"></i>
        <h1 class="text-2xl font-bold text-gray-800 mb-4">Algo salió mal</h1>
        <p class="text-gray-600 mb-6">
          No pudimos completar tu suscripción. Por favor, intenta de nuevo o contacta al soporte técnico.
        </p>
        <BaseButton 
          variant="primary"
          class="w-full mb-4"
          @click="retrySubscription"
        >
          Intentar nuevamente
        </BaseButton>
        <BaseButton 
          variant="secondary"
          class="w-full"
          @click="contactSupport"
        >
          Contactar soporte
        </BaseButton>
      </div>
    </div>
  </template>
  
  <script>
  import BaseButton from "@/components/ui/BaseButton.vue";
  
  export default {
    components: {
      BaseButton,
    },
    methods: {
      retrySubscription() {
        // Redirige a la pantalla de suscripción
        this.$router.push("/plans");
      },
      contactSupport() {
        // Redirige a la pantalla de contacto o abre un correo
        this.$router.push("/contact");
      },
    },
  };
  </script>
  
  <style scoped>
 @media (min-width: 1024px) {
    .error-screen {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: calc(100vh - 200px);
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
  } 

  @media (max-width: 768px) {
    .error-screen {
    display: flex;
    align-items: center;
    justify-content: center;
    padding-bottom: 8vh;
    min-height: calc(100vh - 200px);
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
  }
  </style>
  