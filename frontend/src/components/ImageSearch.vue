<template>
  <div>
    <!-- Modal de búsqueda de imágenes -->
    <div v-if="show" class="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-60 flex items-center justify-center">
      <div class="bg-white w-full max-w-4xl rounded-xl border-2 border-black shadow-xl max-h-[90vh] flex flex-col">
        <!-- Header del modal -->
        <div class="px-6 py-4 border-b-2 border-black flex justify-between items-center bg-gray-50">
          <h3 class="text-lg font-bold text-black">Buscar imágenes para: {{ productTitle }}</h3>
          <BaseButton 
            @click="close" 
            variant="secondary" 
            size="sm"
            class="p-0 min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <i class="bx bx-x text-2xl"></i>
          </BaseButton>
        </div>
        
        <!-- Buscador -->
        <div class="px-6 py-4 border-b border-gray-200">
          <div class="flex space-x-2">
            <BaseInput 
              v-model="searchQuery" 
              placeholder="Buscar imágenes (ej: zapatillas nike air max negras)"
              @keyup.enter="searchImages"
              class="flex-grow"
            />
            <BaseButton 
              @click="searchImages" 
              variant="primary"
              :disabled="isSearching || !searchQuery.trim()"
            >
              <template v-if="isSearching">
                <i class="bx bx-loader bx-spin mr-2"></i>
                Buscando...
              </template>
              <template v-else>
                <i class="bx bx-search mr-2"></i>
                Buscar
              </template>
            </BaseButton>
          </div>
        </div>
        
        <!-- Resultados -->
        <div class="p-6 overflow-y-auto flex-grow">
          <div v-if="isSearching" class="flex flex-col justify-center items-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p class="text-gray-600">Buscando imágenes para "{{ searchQuery }}"...</p>
          </div>
          
          <div v-else-if="error" class="bg-red-50 border-2 border-red-400 rounded-lg p-4 text-red-700">
            <div class="flex">
              <div class="flex-shrink-0 pt-1">
                <i class="bx bx-error-circle text-red-600 text-2xl"></i>
              </div>
              <div class="ml-3">
                <p class="font-bold">Error al buscar imágenes</p>
                <p class="mt-1">{{ error }}</p>
              </div>
            </div>
          </div>
          
          <div v-else-if="images.length === 0 && searchPerformed" class="text-center py-12 text-gray-600">
            <i class="bx bx-image-alt text-5xl mb-3 text-gray-400"></i>
            <p class="text-lg">No se encontraron imágenes para "{{ searchQuery }}"</p>
            <p class="text-sm mt-2">Intenta con otras palabras o términos más generales</p>
          </div>
          
          <div v-else-if="images.length > 0" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div 
              v-for="(image, index) in images" 
              :key="index" 
              class="border-2 rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-all"
              :class="selectedImages.includes(image.url) ? 'border-blue-500' : 'border-gray-300 hover:border-black'"
              @click="toggleImageSelection(image.url)"
            >
              <div class="relative pb-[100%] bg-gray-100">
                <img 
                  :src="image.url" 
                  :alt="image.title || 'Imagen de producto'" 
                  class="absolute inset-0 w-full h-full object-contain p-2"
                />
                <div class="absolute top-2 right-2 bg-white rounded-full p-1 shadow-sm" v-if="selectedImages.includes(image.url)">
                  <i class="bx bx-check text-lg text-blue-500"></i>
                </div>
              </div>
              <div class="p-2 border-t bg-gray-50 flex items-center justify-between">
                <p class="text-xs truncate">{{ image.title || 'Sin título' }}</p>
                <i 
                  class="bx text-lg"
                  :class="selectedImages.includes(image.url) ? 'bx-check-circle text-blue-500' : 'bx-plus-circle text-gray-500'"
                ></i>
              </div>
            </div>
          </div>
          
          <div v-else class="flex flex-col items-center justify-center text-center py-16 text-gray-500">
            <i class="bx bx-image text-6xl mb-4"></i>
            <h3 class="text-lg font-medium mb-2">Busca imágenes para tu producto</h3>
            <p class="text-sm text-gray-400 max-w-md">Encontrá imágenes de alta calidad para destacar tus productos en MercadoLibre</p>
          </div>
        </div>
        
        <!-- Footer con acciones -->
        <div class="px-6 py-4 border-t-2 border-black flex justify-between items-center bg-gray-50">
          <p class="text-sm text-gray-700 font-medium">
            <span v-if="selectedImages.length > 0">
              <i class="bx bx-check-circle text-green-500 mr-1"></i>
              {{ selectedImages.length }} imagen(es) seleccionada(s)
            </span>
          </p>
          <div class="flex space-x-2">
            <BaseButton @click="close" variant="secondary">Cancelar</BaseButton>
            <BaseButton 
              @click="addSelectedImages" 
              variant="primary"
              :disabled="selectedImages.length === 0"
            >
              <i class="bx bx-plus mr-2"></i>
              Agregar imágenes
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import config from '../config';
import BaseButton from './ui/BaseButton.vue';
import BaseInput from './ui/BaseInput.vue';

export default {
  name: 'ImageSearch',
  components: {
    BaseButton,
    BaseInput
  },
  props: {
    show: {
      type: Boolean,
      default: false
    },
    productTitle: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      searchQuery: '',
      images: [],
      selectedImages: [],
      isSearching: false,
      error: null,
      searchPerformed: false
    };
  },
  watch: {
    show(newVal) {
      if (newVal && this.productTitle && !this.searchQuery) {
        this.searchQuery = this.productTitle;
      }
    }
  },
  methods: {
    async searchImages() {
      if (!this.searchQuery.trim() || this.isSearching) return;
      
      this.isSearching = true;
      this.error = null;
      this.searchPerformed = true;
      
      try {
        const jwt = localStorage.getItem('jwt');
        const response = await axios.get(`${config.apiUrl}/ml/search-images`, {
          params: { query: this.searchQuery },
          headers: { 'Authorization': jwt }
        });
        
        if (response.data.success) {
          this.images = response.data.data;
        } else {
          this.error = response.data.message || 'Error desconocido';
        }
      } catch (error) {
        console.error('Error al buscar imágenes:', error);
        this.error = error.response?.data?.message || 'Error al conectar con el servidor';
      } finally {
        this.isSearching = false;
      }
    },
    toggleImageSelection(url) {
      if (this.selectedImages.includes(url)) {
        this.selectedImages = this.selectedImages.filter(i => i !== url);
      } else {
        this.selectedImages.push(url);
      }
    },
    addSelectedImages() {
      this.$emit('images-selected', this.selectedImages);
      this.close();
    },
    close() {
      this.selectedImages = [];
      this.$emit('close');
    }
  }
};
</script> 