<template>
  <div class="bg-white rounded-lg shadow mb-8">
    <div class="border-b p-4">
      <div class="flex justify-between mb-2">
        <HelpButton
          message="Podés editar los detalles del producto haciendo click en 'Editar producto'. Esto te permitirá probar cómo responde el asistente con diferentes configuraciones de producto."
          variant="info"
        />
        <button 
          @click="$emit('toggle-edit')"
          class="text-blue-600 hover:text-blue-800 text-sm flex items-center"
        >
          <i class="fas fa-edit mr-1"></i>
          {{ isEditing ? 'Guardar' : 'Editar producto' }}
        </button>
      </div>
      <div class="flex items-start space-x-4">
        <div class="w-32 h-32 bg-gray-100 rounded-lg flex-shrink-0">
          <img 
            :src="product.image" 
            :alt="product.title"
            class="w-full h-full object-cover rounded-lg"
          />
        </div>
        <div class="flex-1">
          <div class="flex items-center space-x-2">
            <span class="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded">MÁS VENDIDO</span>
            <span class="text-xs text-gray-500">
              <template v-if="isEditing">
                <input 
                  v-model="localProduct.soldCount" 
                  type="number" 
                  class="w-16 border rounded px-1"
                > vendidos
              </template>
              <template v-else>
                {{ product.soldCount }} vendidos
              </template>
            </span>
          </div>
          <h2 class="text-xl font-medium mt-2">
            <template v-if="isEditing">
              <input 
                v-model="localProduct.title" 
                class="w-full border rounded px-2 py-1"
              >
            </template>
            <template v-else>
              {{ product.title }}
            </template>
          </h2>
          <div class="mt-2">
            <template v-if="isEditing">
              <div class="flex items-center space-x-2">
                <span>$</span>
                <input 
                  v-model="localProduct.price" 
                  type="number" 
                  class="w-32 border rounded px-2"
                >
              </div>
              <div class="flex items-center space-x-2 mt-1">
                <span>Cuotas:</span>
                <input 
                  v-model="localProduct.installments" 
                  type="number" 
                  class="w-16 border rounded px-2"
                >
              </div>
            </template>
            <template v-else>
              <span class="text-2xl font-semibold">$ {{ formatPrice(product.price) }}</span>
              <p class="text-green-600 text-sm">
                en {{ product.installments }}x $ {{ formatPrice(product.price / product.installments) }}
              </p>
            </template>
          </div>
          <div class="mt-2 flex items-center space-x-4 text-sm text-gray-600">
            <span class="flex items-center">
              <i class="fas fa-truck text-green-500 mr-1"></i>
              <template v-if="isEditing">
                <select v-model="localProduct.shipping" class="border rounded px-2">
                  <option value="free">Envío gratis</option>
                  <option value="paid">Envío pago</option>
                </select>
              </template>
              <template v-else>
                {{ product.shipping === 'free' ? 'Envío gratis' : 'Envío pago' }}
              </template>
            </span>
            <span class="flex items-center">
              <i class="fas fa-shield-alt text-green-500 mr-1"></i>
              <template v-if="isEditing">
                <input 
                  v-model="localProduct.warranty" 
                  class="w-24 border rounded px-2"
                > meses
              </template>
              <template v-else>
                Garantía {{ product.warranty }} meses
              </template>
            </span>
          </div>
          <div class="mt-4 border-t pt-4">
            <div class="flex items-center space-x-2 mb-2">
              <i class="fas fa-box text-green-500"></i>
              <span class="text-sm">
                <template v-if="isEditing">
                  <input 
                    v-model="localProduct.stock" 
                    type="number" 
                    class="w-20 border rounded px-2"
                  > unidades disponibles
                </template>
                <template v-else>
                  {{ product.stock }} unidades disponibles
                </template>
              </span>
            </div>
          </div>

          <div class="mt-4">
            <h3 class="text-sm font-semibold mb-2">Características:</h3>
            <div class="space-y-2">
              <template v-if="isEditing">
                <div v-for="(char, index) in localProduct.characteristics" :key="index" class="flex space-x-2">
                  <input 
                    v-model="char.key" 
                    class="w-1/3 border rounded px-2 text-sm"
                    placeholder="Característica"
                  >
                  <input 
                    v-model="char.value" 
                    class="w-2/3 border rounded px-2 text-sm"
                    placeholder="Valor"
                  >
                  <button @click="removeCharacteristic(index)" class="text-red-500">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
                <button 
                  @click="addCharacteristic" 
                  class="text-blue-600 text-sm flex items-center mt-2"
                >
                  <i class="fas fa-plus mr-1"></i>
                  Agregar característica
                </button>
              </template>
              <template v-else>
                <div v-for="char in product.characteristics" :key="char.key" class="text-sm">
                  <span class="font-medium">{{ char.key }}:</span> {{ char.value }}
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import HelpButton from '@/components/ui/HelpButton.vue';

export default {
  name: 'ProductCard',
  components: {
    HelpButton
  },
  props: {
    product: {
      type: Object,
      required: true
    },
    isEditing: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      localProduct: JSON.parse(JSON.stringify(this.product))
    };
  },
  watch: {
    product: {
      handler(newProduct) {
        this.localProduct = JSON.parse(JSON.stringify(newProduct));
      },
      deep: true
    },
    isEditing(newVal) {
      if (!newVal) {
        // Cuando termina la edición, emitir el producto actualizado
        this.$emit('update:product', this.localProduct);
      }
    }
  },
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat('es-AR').format(price);
    },
    addCharacteristic() {
      this.localProduct.characteristics.push({ key: '', value: '' });
    },
    removeCharacteristic(index) {
      this.localProduct.characteristics.splice(index, 1);
    }
  }
};
</script>

<style scoped>
/* Estilos para los inputs en modo edición */
input, select {
  background-color: white;
  transition: border-color 0.2s;
}

input:focus, select:focus {
  outline: none;
  border-color: #3B82F6;
  ring: 2px;
  ring-color: #93C5FD;
}
</style> 