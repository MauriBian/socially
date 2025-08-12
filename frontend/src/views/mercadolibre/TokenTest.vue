<template>
  <div class="p-6">
    <div class="max-w-3xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold mb-2">Test de Token MercadoLibre</h1>
        <p class="text-gray-600">Prueba las funcionalidades de autenticación de MercadoLibre</p>
      </div>

      <!-- Token Info Card -->
      <div class="bg-white rounded-lg border-2 border-black p-6 mb-6">
        <h2 class="text-lg font-semibold mb-4">Información del Token</h2>
        
        <div v-if="token" class="space-y-4">
          <div class="flex flex-col">
            <span class="text-sm text-gray-600">Access Token:</span>
            <code class="bg-gray-100 p-2 rounded mt-1 break-all">
              {{ token.accessToken }}
            </code>
          </div>
          
          <div class="flex flex-col">
            <span class="text-sm text-gray-600">Expira en:</span>
            <span class="font-medium">
              {{ formatExpirationDate(token.expiresAt) }}
            </span>
          </div>
        </div>

        <div v-else class="text-gray-500 italic">
          No hay token disponible
        </div>
      </div>

      <!-- Actions -->
      <div class="space-y-4">
        <BaseButton
          variant="primary"
          size="lg"
          @click="getToken"
          :loading="isLoading"
          class="w-full"
        >
          <i class="bx bx-refresh mr-2"></i>
          Obtener Token
        </BaseButton>

        <BaseButton
          variant="outline"
          size="lg"
          @click="exchangeCode"
          :loading="isExchanging"
          class="w-full"
        >
          <i class="bx bx-transfer mr-2"></i>
          Intercambiar Código por Token
        </BaseButton>
      </div>

      <!-- Status Messages -->
      <div v-if="error" class="mt-4 p-4 bg-red-100 text-red-700 rounded-lg">
        <p class="font-medium">Error:</p>
        <p>{{ error }}</p>
      </div>

      <div v-if="success" class="mt-4 p-4 bg-green-100 text-green-700 rounded-lg">
        <p>{{ success }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import BaseButton from '@/components/ui/BaseButton.vue';

export default {
  name: 'MercadoLibreTokenTest',
  components: {
    BaseButton
  },
  data() {
    return {
      token: null,
      isLoading: false,
      isExchanging: false,
      error: null,
      success: null
    }
  },
  methods: {
    async getToken() {
      this.clearMessages();
      this.isLoading = true;
      
      try {
        const response = await this.$store.dispatch('channel/getMercadoLibreToken');
        if (response.success) {
          this.token = response.data;
          this.success = 'Token obtenido exitosamente';
        }
      } catch (error) {
        this.error = error.message || 'Error al obtener el token';
      } finally {
        this.isLoading = false;
      }
    },
    
    async exchangeCode() {
      this.clearMessages();
      this.isExchanging = true;
      
      try {
        // Simulamos un código de prueba - en producción vendría de la URL
        const response = await this.$store.dispatch('channel/exchangeMercadoLibreCode');
        
        if (response.success) {
          this.success = 'Código intercambiado exitosamente';
          await this.getToken(); // Actualizamos el token mostrado
        }
      } catch (error) {
        this.error = error.message || 'Error al intercambiar el código';
      } finally {
        this.isExchanging = false;
      }
    },
    
    formatExpirationDate(date) {
      if (!date) return 'No disponible';
      const expirationDate = new Date(date);
      return expirationDate.toLocaleString();
    },
    
    clearMessages() {
      this.error = null;
      this.success = null;
    }
  },
  async created() {
    await this.getToken();
  }
}
</script>

<style scoped>
.break-all {
  word-break: break-all;
}
</style> 