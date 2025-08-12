<template>
    <div class="success-screen flex items-center justify-center">
      <div class="bg-white rounded-lg shadow-lg p-8 text-center max-w-md border-2 border-black">
        <i class="bx bx-check-circle text-6xl text-green-500 mb-4"></i>
        <h1 class="text-2xl font-bold text-gray-800 mb-4">¡Suscripción exitosa!</h1>
        <p class="text-gray-600 mb-6">
          Gracias por suscribirte. Estamos emocionados de que te unas a nosotros. Prepárate para llevar tus publicaciones al siguiente nivel.
        </p>
        <BaseButton 
          variant="primary"
          class="w-full mb-4"
          @click="goToHome"
        >
          Ir al inicio
        </BaseButton>
        <BaseButton 
          variant="secondary"
          class="w-full"
          @click="exploreFeatures"
        >
          Comenzar a publicar
        </BaseButton>
      </div>
    </div>
  </template>
  
  <script>
  import BaseButton from "@/components/ui/BaseButton.vue";
  import confetti from "canvas-confetti";

  export default {
    components: {
      BaseButton,
    },
    created () {
      this.launchConfetti()
    },  
    methods: {
    launchConfetti() {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6, x: 0.55 },
      });
      },
      goToHome() {
        this.$router.push("/");
      },
      exploreFeatures() {
        this.$router.push("/mercadolibre");
      },
    },
  };
  </script>
  
  <style scoped>

  @media (min-width: 1024px) {
    .success-screen {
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
    .success-screen {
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
  