<template>
  <div class="reset-password flex items-center justify-center min-h-screen">
    <div class="bg-white p-8 rounded-lg shadow-lg w-full max-w-lg border-2 border-black">
      <h1 class="text-3xl font-bold text-tealDark mb-4 text-center">Restablecer Contraseña</h1>
      <h2 class="text-xl font-semibold text-darkGray mb-6 text-center">Ingresa una nueva contraseña</h2>

      <!-- Mostrar el error si existe -->
      <div v-if="formError" class="text-red-500 text-center mb-4">
        {{ formError }}
      </div>

      <!-- Mostrar el mensaje de éxito -->
      <div v-if="successMessage" class="text-green-500 text-center mb-4">
        {{ successMessage }}
      </div>

      <form @submit.prevent="handleResetPassword" class="space-y-4" v-if="!successMessage">
        <BaseInput
          label="Nueva contraseña"
          id="new-password"
          type="password"
          v-model="password"
          placeholder="Ingresa una nueva contraseña"
          :error="passwordError"
          errorMessage="La contraseña debe tener al menos 6 caracteres."
        />

        <BaseInput
          label="Confirmar contraseña"
          id="confirm-password"
          type="password"
          v-model="confirmPassword"
          placeholder="Confirma tu nueva contraseña"
          :error="confirmPasswordError"
          errorMessage="Las contraseñas no coinciden."
        />

        <div class="flex justify-center">
          <BaseButton variant="primary" size="md" type="submit">
            Restablecer Contraseña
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
      password: '',
      confirmPassword: '',
      passwordError: false,
      confirmPasswordError: false,
      formError: '', // Nueva propiedad para almacenar los mensajes de error
      successMessage: '', // Nueva propiedad para almacenar el mensaje de éxito
    };
  },
  methods: {
    async handleResetPassword() {
      this.passwordError = false;
      this.confirmPasswordError = false;
      this.formError = '';
      this.successMessage = '';

      // Validar la contraseña
      if (!this.isValidPassword(this.password)) {
        this.passwordError = true;
        this.formError = 'La contraseña debe tener al menos 6 caracteres.';
        return;
      }

      // Validar que las contraseñas coincidan
      if (this.password !== this.confirmPassword) {
        this.confirmPasswordError = true;
        this.formError = 'Las contraseñas no coinciden.';
        return;
      }

      // Obtener el token desde la URL
      const token = this.getTokenFromHash();

      if (!token) {
        this.formError = 'No se encontró un token válido en la URL.';
        return;
      }

      // Obtener el token de refresco desde la URL
      const refreshToken = this.getRefreshTokenFromHash();

      if (!refreshToken) {
        this.formError = 'No se encontró un token de refresco válido en la URL.';
        return;
      }

      // Intentar restablecer la contraseña usando Supabase
      try {
        const { error } = await this.resetPassword(token, refreshToken,this.password);

        if (error) {
          this.formError = `Error al restablecer la contraseña: ${error.message}`;
        } else {
          this.successMessage = '¡Tu contraseña ha sido restablecida con éxito! Ahora puedes iniciar sesión.';
          this.password = '';
          this.confirmPassword = '';
        }
      } catch (err) {
        this.formError = 'Error inesperado al intentar restablecer la contraseña.';
        console.error(err);
      }
    },
    getTokenFromHash() {
      const hash = window.location.hash;
      if (hash) {
        const params = hash.substring(1).split('&');
        for (const param of params) {
          const [key, value] = param.split('=');
          if (key === 'access_token') {
            return value;
          }
        }
      }
      return null;
    },
    getRefreshTokenFromHash() {
      const hash = window.location.hash;
      if (hash) {
        const params = hash.substring(1).split('&');
        for (const param of params) {
          const [key, value] = param.split('=');
          if (key === 'refresh_token') {
            return value;
          }
        }
      }
      return null;
    },
    goBackToLogin() {
      this.$router.push('/login');
    },
    isValidPassword(password) {
      return password.length >= 6;
    },
    async resetPassword(token, refreshToken, password) {
      const response = await this.$store.dispatch('user/resetPassword', { token, refreshToken, password });

      if (response.resetPasswordError) {
        throw new Error(response.resetPasswordError);
      }
      return response;
    },
  },
};
</script>

<style scoped>
.reset-password {
  width: 100%;
}
</style>
