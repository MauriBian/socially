<template>
  <transition-group name="list" tag="div" class="space-y-4">
    <div v-for="(product, index) in products" 
         :key="product.id" 
         class="bg-white rounded-lg border-2 border-gray-900 shadow-sm overflow-hidden
                hover:shadow-lg transition-all duration-200"
         :class="{'highlight-new': product.isNew}">
      <!-- Cabecera del producto -->
      <div class="p-4 flex items-center justify-between border-b border-gray-900"
           @click="toggleProduct(index)">
        <div class="flex items-center space-x-3 flex-1">
          <i class="bx text-xl text-gray-400 transition-transform duration-200"
             :class="product.isCollapsed ? 'bx-chevron-right' : 'bx-chevron-down'"></i>
          
          <div class="flex-1 min-w-0">
            <h3 class="font-medium text-gray-900 truncate">{{ product.title }}</h3>
            <p class="text-sm text-gray-500 truncate">{{ product.category || 'Sin categoría' }}</p>
          </div>
          
          <span :class="getStatusClass(product.status)" 
                class="px-3 py-1 text-xs font-medium rounded-full">
            {{ getStatusText(product.status) }}
          </span>
        </div>

        <!-- Acciones -->
        <div class="flex items-center space-x-3 ml-4" @click.stop>
          <!-- Toggle switch para "Listo para publicar" con validación -->
          <div 
            class="flex items-center relative cursor-pointer group"
            @click="validateAndToggleReady(product, index, $event)"
            :class="{'opacity-50 pointer-events-none': product.status === 'generando' || product.status === 'error' || isToggling}"
          >
            <div class="flex items-center mr-2">
              <span class="text-xs font-medium mr-2" :class="{'text-green-600': product.readyToPublish}">
              {{ product.readyToPublish ? 'Listo' : 'No listo' }}
              </span>
              <div
                class="w-11 h-6 bg-gray-200 rounded-full border border-gray-300 flex items-center transition-all duration-200"
                :class="{'bg-green-400 border-green-500': product.readyToPublish}"
              >
                <div
                  class="w-4 h-4 rounded-full transform transition-transform duration-200 mx-1 bg-white shadow-md"
                  :class="{'translate-x-5': product.readyToPublish}"
                ></div>
              </div>
            </div>

            <!-- Tooltip de errores mejorado -->
            <div v-if="!product.readyToPublish && product.validationErrors && product.validationErrors.length" 
                 class="fixed transform -translate-y-full -translate-x-1/2
                        invisible group-hover:visible mb-3 w-72 
                        bg-white text-sm rounded-lg shadow-xl border-2 border-red-500 z-[9999]"
                 :style="{
                   left: tooltipPosition.x + 'px',
                   top: tooltipPosition.y + 'px'
                 }"
            >
              <!-- Flecha del tooltip -->
              <div class="absolute bottom-0 right-4 w-4 h-4 bg-white border-r-2 border-b-2 border-red-500
                          transform rotate-45 translate-y-2 -mb-2">
              </div>
              
              <!-- Contenido del tooltip -->
              <div class="relative p-3 bg-white rounded-lg">
                <div class="text-red-600 font-medium mb-2">Producto incompleto:</div>
                <ul class="list-disc pl-4 text-sm text-gray-700 space-y-1">
                  <li v-for="(error, i) in product.validationErrors" :key="i">
                    {{ error }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
          
          <!-- Botón de eliminar -->
          <BaseButton
            @click.stop="removeProduct(index)"
            variant="warning"
            size="sm"
            title="Eliminar producto"
          >
            <i class="bx bx-trash"></i>
          </BaseButton>
        </div>
      </div>

      <!-- Contenido del producto -->
      <div v-show="!product.isCollapsed" 
           class="p-4 bg-gray-50 border-t border-gray-900">
        <slot name="product-content" :product="product" :index="index"></slot>
      </div>
    </div>
  </transition-group>
</template>

<script>
import BaseButton from '@/components/ui/BaseButton.vue'

export default {
  name: 'ProductList',
  components: {
    BaseButton
  },
  props: {
    products: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      isToggling: false,
      tooltipPosition: {
        x: 0,
        y: 0
      }
    }
  },
  methods: {
    toggleProduct(index) {
      this.$emit('toggle-product', index);
    },
    removeProduct(index) {
      this.$emit('remove-product', index);
    },
    
    // Método para validar antes de cambiar el estado de "listo"
    validateAndToggleReady(product, index, event) {
      if (this.isToggling) return;
      
      // Calcular la posición del tooltip basado en el elemento que disparó el evento
      const rect = event.target.getBoundingClientRect();
      this.tooltipPosition = {
        x: rect.left + (rect.width / 2),
        y: rect.top - 10
      };

      // Si ya está marcado como listo, permitir desmarcarlo siempre
      if (product.readyToPublish) {
        this.handleToggleReadyToPublish(index);
        return;
      }
      
      // Si no está listo, validar antes de marcarlo
      this.$emit('validate-product', { product, index, callback: (isValid, errors) => {
        if (isValid) {
          // Si es válido, permitir marcarlo como listo
          this.handleToggleReadyToPublish(index);
        } else {
          // Si no es válido, actualizar los errores pero no cambiar el estado
          console.log('Producto no válido para marcar como listo', errors);
        }
      }});
    },
    
    // Método para evitar doble ejecución con debounce
    handleToggleReadyToPublish(index) {
      if (this.isToggling) return;
      
      this.isToggling = true;
      this.$emit('toggle-ready-to-publish', index);
      
      setTimeout(() => {
        this.isToggling = false;
      }, 300);
    },
    
    getStatusClass(status) {
      switch(status) {
        case 'listo':
          return 'bg-green-100 text-green-600';
        case 'error':
          return 'bg-red-100 text-red-600';
        case 'generando':
          return 'bg-blue-100 text-blue-600';
        case 'pendiente':
        default:
          return 'bg-gray-100 text-gray-600';
      }
    },
    getStatusText(status) {
      switch(status) {
        case 'listo':
          return 'Listo';
        case 'error':
          return 'Error';
        case 'generando':
          return 'Generando...';
        case 'pendiente':
        default:
          return 'Pendiente';
      }
    }
  }
}
</script>

<style scoped>
/* Animaciones para transition-group */
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from {
  opacity: 0;
  transform: translateY(30px);
}
.list-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}

/* Animación para nuevos productos */
@keyframes highlight {
  0% {
    background-color: rgba(59, 130, 246, 0.2);
    transform: translateX(-10px);
    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.4);
  }
  50% {
    background-color: rgba(59, 130, 246, 0.15);
    transform: translateX(0);
    box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.3);
  }
  100% {
    background-color: white;
    box-shadow: none;
  }
}

.highlight-new {
  animation: highlight 2s ease-in-out;
}

/* Asegurarse que el tooltip siempre esté por encima */
.group:hover {
  z-index: 9999;
}
</style> 