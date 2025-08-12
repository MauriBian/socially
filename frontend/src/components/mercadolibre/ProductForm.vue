<template>
  <div class="bg-white rounded-xl border-2 border-black p-4 mb-6 shadow-md" 
       :class="{'opacity-60 pointer-events-none': disabled}">
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center">
        <h3 class="text-lg font-bold text-black">Agregar nuevo producto</h3>
        <!-- Ayuda sobre el proceso de autocompletado -->
        <HelpButton 
          class="ml-2" 
          message="Ingresa el nombre del producto y con un click, la IA generará automáticamente descripciones, atributos, categorías e imágenes. Podés editar todos los datos después de autocompletar."
          variant="info"
        />
      </div>
      
      <button 
        v-if="!expanded" 
        @click="toggleExpanded" 
        class="text-blue-600 text-sm flex items-center"
      >
        <i class="bx bx-plus-circle mr-1"></i> Mostrar opciones avanzadas
      </button>
      <button 
        v-else 
        @click="toggleExpanded" 
        class="text-blue-600 text-sm flex items-center"
      >
        <i class="bx bx-minus-circle mr-1"></i> Modo simple
      </button>
    </div>
    
    <div class="flex flex-col md:flex-row gap-3">
      <div class="flex-grow relative">
        <BaseInput
          v-model="productTitle"
          placeholder="Nombre del producto (ej: Zapatillas Nike Air Max negras)"
          :disabled="isAddingProduct || maxReached"
          class="h-full"
          @keyup.enter="!isAddingProduct && productTitle.trim() && addProduct()"
        />
      </div>
      
      <BaseButton
        @click="addProduct"
        variant="primary"
        :disabled="isAddingProduct || maxReached || !productTitle.trim()"
        class="whitespace-nowrap"
      >
        <template v-if="isAddingProduct">
          <i class="bx bx-loader bx-spin mr-2"></i>
          Procesando...
        </template>
        <template v-else>
          <i class="bx bx-plus mr-2"></i>
          Agregar y autocompletar
        </template>
      </BaseButton>
    </div>
    
    <!-- Contenido expandible -->
    <transition name="expand">
      <div v-if="expanded" class="mt-3 space-y-3">
        <div class="relative">
          <label class="block text-sm font-bold text-black mb-1">
            Descripción (opcional)
          </label>
          <textarea
            v-model="productDescription"
            class="w-full p-2 border-2 border-black rounded-lg"
            rows="2"
            placeholder="Añade detalles como color, talla, material, características especiales, etc."
            :disabled="isAddingProduct || maxReached"
          ></textarea>
        </div>
        
        <!-- Alerta de revisión -->
        <div v-if="showReviewAlert" class="bg-yellow-50 border-l-4 border-yellow-400 p-3 relative text-sm">
          <button 
            @click="hideReviewAlert" 
            class="absolute top-1 right-1 text-yellow-700 hover:text-yellow-900"
            title="Ocultar mensaje"
          >
            <i class="bx bx-x"></i>
          </button>
          <div class="flex">
            <div class="flex-shrink-0">
              <i class="bx bx-info-circle text-yellow-600"></i>
            </div>
            <div class="ml-3">
              <h3 class="text-xs font-medium text-yellow-800">
                Importante: Revisar antes de publicar
              </h3>
              <p class="text-xs text-yellow-700 mt-1">
                Verificá título, descripción, precio y atributos generados automáticamente.
              </p>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import HelpButton from '@/components/ui/HelpButton.vue'

export default {
  name: 'ProductForm',
  components: {
    BaseButton,
    BaseInput,
    HelpButton
  },
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    isAddingProduct: {
      type: Boolean,
      default: false
    },
    maxReached: {
      type: Boolean,
      default: false
    },
    initialExpanded: {
      type: Boolean,
      default: false
    },
    initialReviewAlert: {
      type: Boolean,
      default: true
    },
    value: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      expanded: this.initialExpanded,
      showReviewAlert: this.initialReviewAlert,
      productTitle: this.value,
      productDescription: this.description
    }
  },
  watch: {
    value(newVal) {
      this.productTitle = newVal;
    },
    description(newVal) {
      this.productDescription = newVal;
    },
    productTitle(newVal) {
      this.$emit('update:value', newVal);
    },
    productDescription(newVal) {
      this.$emit('update:description', newVal);
    }
  },
  methods: {
    toggleExpanded() {
      this.expanded = !this.expanded;
      this.$emit('toggle-expanded', this.expanded);
    },
    hideReviewAlert() {
      this.showReviewAlert = false;
      this.$emit('update:review-alert', false);
    },
    addProduct() {
      if (!this.productTitle.trim() || this.isAddingProduct || this.maxReached) return;
      this.$emit('add-product', {
        title: this.productTitle,
        description: this.productDescription
      });
    }
  }
}
</script>

<style scoped>
/* Animación para expandir/colapsar */
.expand-enter-active,
.expand-leave-active {
  transition: max-height 0.3s ease, opacity 0.3s ease;
  max-height: 500px;
  overflow: hidden;
}
.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
}
</style> 