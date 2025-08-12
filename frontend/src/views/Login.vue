<template>
  <div class="login flex items-center justify-center min-h-screen ">
    <div class="bg-white p-10 rounded-xl shadow-xl w-full border-2 border-black max-w-lg ">
      <h1 class="text-3xl font-bold text-tealDark mb-4 text-center">Socially</h1>
      <h2 class="text-xl font-semibold text-darkGray mb-6 text-center">{{ isLogin ? 'Iniciar sesión' : 'Registrate' }}</h2>

      <div class="space-y-4">
        <BaseInput
          label="Correo electrónico"
          id="email"
          type="email"
          v-model="email"
          placeholder="Ingresá tu correo electrónico"
          :error="emailError"
          errorMessage="Por favor, ingresá un correo válido."
        />

        <BaseInput
          @keyup.enter="handleSubmit"
          label="Contraseña"
          id="password"
          type="password"
          v-model="password"
          placeholder="Ingresá tu contraseña"
          :error="passwordError"
          :errorMessage="password.length < 6 ? 'La contraseña debe tener al menos 6 caracteres' : 'La contraseña es obligatoria.'"
        />

        <!-- Mostrar campo adicional de confirmación de contraseña en el registro -->
        <BaseInput
          v-if="!isLogin"
          @keyup.enter="handleSubmit"
          label="Confirmar contraseña"
          id="confirmPassword"
          type="password"
          v-model="confirmPassword"
          placeholder="Confirmá tu contraseña"
          :error="confirmPasswordError"
          errorMessage="Las contraseñas no coinciden."
        />

        <BaseInput
          v-if="!isLogin"
          @keyup.enter="handleSubmit"
          label="Número de teléfono"
          id="phone"
          type="number"
          v-model="phone"
          placeholder="Ingresá tu número de teléfono"
          :error="phoneError"
          :errorMessage="phone?.length < 6 ? 'El número de teléfono debe tener al menos 6 caracteres' : 'El número de teléfono es obligatorio.'"
        />

        <div v-if="loginError" class="text-center mt-4">
          <p class="text-sm text-red-500">Usuario o contraseña incorrectos.</p>
        </div>

        <div v-if="registerError" class="text-center mt-4">
          <p class="text-sm text-red-500">El usuario ya existe.</p>
        </div>

        <div class="flex justify-center">
          <BaseButton
            @click="handleSubmit"
            variant="primary"
            size="md"
            type="submit"
          >
            {{ isLogin ? 'Iniciar sesión' : 'Registrarme' }}
          </BaseButton>
        </div>
      </div>

      <!-- Botón de '¿Olvidaste tu cuenta?' -->


      <div class="text-center my-4">
        <p class="text-sm text-gray-600">O {{ isLogin ? 'inicia sesión con:' : 'registrate con:' }}</p>
      </div>

       <div class="flex space-x-4 justify-center">
        <BaseButton
          variant="outline"
          size="md"
          @click="socialLogin('Google')"
        >
          <img src="https://res.cloudinary.com/dokyi7bjy/image/upload/v1727540292/socially/google.png" alt="Google" class="inline-block w-5 mr-2 mb-1" />
          Google
        </BaseButton>
      </div>

      <div v-if="isLogin" class="text-center mt-4">
        <a href="/forgot-password" class="text-tealDark hover:text-teal-700 text-sm">
        ¿Olvidaste tu cuenta?
        </a>
      </div>

      <div class="text-center mt-4">
        <a @click="toggleAuthMode" class="text-tealDark hover:text-teal-700 text-sm cursor-pointer">
          {{ isLogin ? '¿No tenés una cuenta? Registrate' : '¿Ya tenés una cuenta? Iniciá sesión' }}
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
    BaseButton
  },
  data() {
    return {
      isLogin: true, // Alternar entre Iniciar sesión y Registrarse
      email: '',
      password: '',
      confirmPassword: '', // Para registro
      emailError: false,
      phoneError: false,
      passwordError: false,
      confirmPasswordError: false,
      loginError: false,
      registerError: false,
      isLoading: false
    };
  },
  created() {
    this.isLogin = this.$route.name === 'login';
    this.isRegister = this.$route.name === 'register';
  },
  methods: {
    toggleAuthMode() {
      // Alterna entre login y registro
      this.isLogin = !this.isLogin;
    },

    async handleSubmit() {
      this.resetErrors();

      // Validar el correo electrónico
      if (!this.isValidEmail(this.email)) {
        this.emailError = true;
      }

      if (!this.isValidPhone(this.phone) && !this.isLogin) {
        this.phoneError = true;
      }

      // Validar la contraseña
      if (this.password.trim() === '') {
        this.passwordError = true;
      }

      // Validar la confirmación de la contraseña si está en modo registro
      if (!this.isLogin && this.password !== this.confirmPassword) {
        this.confirmPasswordError = true;
      }


      // Si no hay errores, procesar el formulario
      if (!this.emailError && !this.passwordError && !this.confirmPasswordError) {
        if (this.isLogin) {
          // Llamar a la acción de login
          const loginReponse = await this.$store.dispatch('user/login', {
            email: this.email,
            password: this.password
          });

          if (loginReponse.loginError) {
            this.loginError = true;
          } else {
            this.$router.push('/');
          }

        } else {
            if (!this.isLoading) {
              this.isLoading = true;
              const registerReponse = await this.$store.dispatch('user/register', {
              email: this.email,
              password: this.password,
              phone: this.phone
            });

            if (registerReponse.registerError) {
              this.registerError = true;
            } else {
              this.$router.push('/');
            }
            this.isLoading = false;
          }



        }
      }
    },

    resetErrors() {
      this.emailError = false;
      this.passwordError = false;
      this.confirmPasswordError = false;
    },

    isValidEmail(email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    },

    isValidPhone(phone) {
      const re = /^\+?[0-9\s-]{7,15}$/;
      return re.test(phone);
    },

    async socialLogin(provider) {
      if (!this.isLoading) {
        this.isLoading = true;
        const loginReponse = await this.$store.dispatch('user/socialLogin', {
          provider,
        });

        if (loginReponse.loginError) {
          this.loginError = true;
        } else {
          this.$router.push('/');
        }
        this.isLoading = false;
      }
    },

    forgotAccount() {
      alert('Función de recuperación de cuenta. Aquí puedes redirigir al usuario o abrir un modal.');
    }
  }
};
</script>

<style scoped>
.login {
  width: 100%;
}
</style>