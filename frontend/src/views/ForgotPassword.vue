<template>
  <div class="forgot-password flex items-center justify-center min-h-screen">
    <div class="bg-white p-8 rounded-lg shadow-lg w-full max-w-lg border-2 border-black">
      <h1 class="text-3xl font-bold text-tealDark mb-4 text-center">Recuperar Cuenta</h1>
      <h2 class="text-xl font-semibold text-darkGray mb-6 text-center">
        Ingresá tu correo para recibir un link de recuperación
      </h2>

      <!-- Success Message -->
      <div v-if="successMessage" class="text-center bg-green-100 text-green-700 py-2 px-4 mb-4 rounded-md">
        {{ successMessage }}
      </div>

      <form v-if="!successMessage" @submit.prevent="handleForgotPassword" class="space-y-4">
        <BaseInput
          label="Correo electrónico"
          id="email"
          type="email"
          v-model="email"
          placeholder="Ingresá tu correo electrónico"
          :error="emailError"
          errorMessage="Por favor, ingresa un correo válido."
        />

        <div class="flex justify-center">
          <BaseButton variant="primary" size="md" type="submit">
            Enviar link de Recuperación
          </BaseButton>
        </div>
      </form>

      <div class="text-center mt-4">
        <a @click="goBackToLogin" class="text-tealDark hover:text-teal-700 text-sm cursor-pointer">
          Volver al inicio de sesión
        </a>
      </div>
    </div>
  </div>
</template>

<script>
import BaseInput from '../components/ui/BaseInput.vue';
import BaseButton from '../components/ui/BaseButton.vue';

export default {
  components: {
    BaseInput,
    BaseButton,
  },
  data() {
    return {
      email: '',
      emailError: false,
      successMessage: '', // State to manage success message
    };
  },
  methods: {
    handleForgotPassword() {
      this.emailError = false;
      this.successMessage = '';

      // Validar el correo electrónico
      if (!this.isValidEmail(this.email)) {
        this.emailError = true;
      }

      if (!this.emailError) {
        // Aquí puedes despachar una acción para enviar un enlace de recuperación
        this.$store
          .dispatch('user/forgotPassword', { email: this.email })
          .then(() => {
            // Display the success message if email is sent
            this.successMessage = `Se ha enviado un enlace de recuperación a tu correo electrónico (${this.email}). Por favor, revisa tu bandeja de entrada y sigue las instrucciones para restablecer tu contraseña.`;
            this.email = ''; // Optionally clear the input field after successful submission
          })
          .catch((error) => {
            // Handle error if the email couldn't be sent
            console.error('Error enviando el correo de recuperación:', error);
          });
      }
    },

    goBackToLogin() {
      // Redirigir al usuario a la página de inicio de sesión
      this.$router.push('/login');
    },

    isValidEmail(email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    },
  },
};
</script>

<style scoped>
.forgot-password {
  width: 100%;
}
</style>
