<template>
  <div class="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border-2 border-black p-6">
    <div class="flex flex-col gap-6">
      <!-- Header de IA con HelpButton al lado del título -->
      <div>
        <div class="flex items-center gap-2 mb-2">
          <h3 class="text-lg font-bold text-black flex items-center gap-2">
            <i class="bx bxs-magic-wand text-purple-600"></i>
            Generación con IA
          </h3>
          
          <!-- HelpButton movido al lado del título -->
          <HelpButton
            message="Una vez que tengas tus productos con todos los datos completos, podés publicarlos automáticamente en MercadoLibre con un click."
            variant="info"
          />
        </div>
        
        <div class="text-gray-600">
          <p class="font-medium">Todos los productos serán publicados automáticamente en MercadoLibre</p>
        </div>
      </div>
      
      <!-- Barra de progreso cuando se están procesando productos -->
      <div v-if="isPublishing" class="space-y-4">
        <div class="w-full bg-gray-200 rounded-full h-4">
          <div
            class="bg-blue-600 h-4 rounded-full transition-all duration-300 ease-in-out"
            :style="{ width: `${publishingProgress}%` }"
          ></div>
        </div>
        <p class="text-center text-sm font-medium text-gray-600">
          Publicando productos... {{ publishedCount }} de {{ totalProductsToPublish }}
        </p>
      </div>
      
      <!-- Estadísticas de productos -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <!-- Total de productos -->
        <div class="bg-white rounded-lg border-2 border-black p-4 flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Total de productos</p>
            <p class="text-2xl font-bold text-black">{{ totalProducts }}</p>
          </div>
          <div class="bg-gray-100 p-3 rounded-full">
            <i class="bx bx-package text-gray-600 text-xl"></i>
          </div>
        </div>
        
        <!-- Listos para publicar -->
        <div class="bg-white rounded-lg border-2 border-black p-4 flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Listos para publicar</p>
            <p class="text-2xl font-bold text-green-600">{{ readyToPublishCount }}</p>
          </div>
          <div class="bg-green-100 p-3 rounded-full">
            <i class="bx bx-check-circle text-green-600 text-xl"></i>
          </div>
        </div>
        
        <!-- Pendientes -->
        <div class="bg-white rounded-lg border-2 border-black p-4 flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Pendientes</p>
            <p class="text-2xl font-bold text-yellow-600">{{ pendingCount }}</p>
          </div>
          <div class="bg-yellow-100 p-3 rounded-full">
            <i class="bx bx-time text-yellow-600 text-xl"></i>
          </div>
        </div>
        
        <!-- Con errores -->
        <div class="bg-white rounded-lg border-2 border-black p-4 flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Con errores</p>
            <p class="text-2xl font-bold text-red-600">{{ errorCount }}</p>
          </div>
          <div class="bg-red-100 p-3 rounded-full">
            <i class="bx bx-error-circle text-red-600 text-xl"></i>
          </div>
        </div>
      </div>
      
      <!-- Botón de publicación con debounce -->
      <div class="flex justify-center">
        <BaseButton
          @click="handlePublishClick"
          variant="success"
          size="md"
          :disabled="!canPublish || isPublishing || isDebouncing"
          class="px-10 py-3 w-full sm:w-auto"
        >
          <template v-if="isPublishing">
            <i class="bx bx-loader bx-spin mr-2"></i>
            Publicando...
          </template>
          <template v-else-if="isDebouncing">
            <i class="bx bx-time mr-2"></i>
            Procesando...
          </template>
          <template v-else>
            <i class="bx bx-store mr-2"></i>
            Publicar en MercadoLibre
          </template>
        </BaseButton>
      </div>
      
      <!-- Alerta para publicación vacía -->
      <transition name="fade">
        <div v-if="showPublishError" class="bg-red-50 border-l-4 border-red-500 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <i class="bx bx-error text-red-500"></i>
            </div>
            <div class="ml-3">
              <p class="text-sm text-red-600">
                {{ publishErrorMessage || 'No hay productos listos para publicar.' }}
              </p>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script>
import BaseButton from '@/components/ui/BaseButton.vue'
import HelpButton from '@/components/ui/HelpButton.vue'

export default {
  name: 'PublishSection',
  components: {
    BaseButton,
    HelpButton
  },
  props: {
    totalProducts: {
      type: Number,
      required: true
    },
    readyToPublishCount: {
      type: Number,
      required: true
    },
    pendingCount: {
      type: Number,
      required: true
    },
    errorCount: {
      type: Number,
      required: true
    },
    isPublishing: {
      type: Boolean,
      default: false
    },
    publishingProgress: {
      type: Number,
      default: 0
    },
    publishedCount: {
      type: Number,
      default: 0
    },
    totalProductsToPublish: {
      type: Number,
      default: 0
    },
    showPublishError: {
      type: Boolean,
      default: false
    },
    publishErrorMessage: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isDebouncing: false
    }
  },
  computed: {
    canPublish() {
      return this.readyToPublishCount > 0 && !this.isPublishing;
    }
  },
  methods: {
    handlePublishClick() {
      if (this.isDebouncing || this.isPublishing) return;
      
      this.isDebouncing = true;
      
      // Prevenir múltiples clics
      setTimeout(() => {
        this.isDebouncing = false;
        this.$emit('publish-products');
      }, 300);
    }
  }
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: all 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style> 