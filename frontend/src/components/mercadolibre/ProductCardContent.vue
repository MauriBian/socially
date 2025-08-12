<template>
  <div class="space-y-8">
    <!-- Grid para la información básica y columna derecha -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <!-- Columna izquierda -->
      <div class="space-y-6">
    <!-- Información básica -->
        <div class="bg-white shadow-md rounded-xl p-6 border-2 border-gray-800">
          <div class="flex items-center mb-4">
            <i class="bx bx-info-circle text-xl text-blue-600 mr-2"></i>
            <h4 class="text-lg font-semibold text-gray-800">Información básica</h4>
          </div>
          
          <div class="space-y-4">
            <!-- Campos existentes con nuevo diseño -->
            <div class="form-group">
              <label class="label-primary">Título *</label>
              <input v-model="product.title" class="input-primary" placeholder="Título del producto"/>
            </div>
            
            <div class="form-group">
              <label class="label-primary">Categoría *</label>
        <div class="relative">
          <input
            v-model="product.categorySearch"
                  class="input-primary"
            :placeholder="product.categoryPlaceholder || product.predictedCategory?.categoryName || 'Buscar categoría...'"
            @input="$emit('search-categories', product)"
            @focus="$emit('show-categories', product)"
          />
          
          <!-- Dropdown de categorías -->
          <div v-if="product.showCategories" 
                class="absolute z-10 w-full mt-1 bg-white border-2 border-black rounded-lg shadow-lg max-h-60 overflow-y-auto">
            <!-- Categoría sugerida destacada -->
            <div v-if="product.predictedCategory" 
                  @click="$emit('select-category', product, product.predictedCategory)"
                  class="p-3 hover:bg-gray-100 cursor-pointer border-b-2 border-black bg-green-50">
              <div class="font-bold text-green-600">Categoría Sugerida:</div>
              <div>{{ product.predictedCategory.categoryName }}</div>
            </div>
            
            <!-- Lista de todas las categorías -->
            <div v-for="category in filteredCategories" 
                  :key="category.id"
                  @click="$emit('select-category', product, category)"
                  class="p-3 hover:bg-gray-100 cursor-pointer"
                  :class="{
                    'bg-green-50': category.id === product.predictedCategory?.categoryId,
                    'bg-blue-50': category.id === product.category && category.id !== product.predictedCategory?.categoryId
                  }">
              {{ category.name }}
              <span v-if="category.id === product.category" class="ml-2 text-blue-600">(Seleccionada)</span>
              <span v-else-if="category.id === product.predictedCategory?.categoryId" class="ml-2 text-green-600">(Sugerida)</span>
            </div>
          </div>
        </div>
      </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="form-group">
                <label class="label-primary">Condición *</label>
                <select v-model="product.condition" class="select-primary">
            <option value="new">Nuevo</option>
            <option value="used">Usado</option>
              <option value="reconditioned">Reacondicionado</option>
                </select>
              </div>

              <div class="form-group">
                <label class="label-primary">Tipo de publicación *</label>
                <select v-model="product.listingType" class="select-primary">
                  <option value="gold_special">Clásica</option>
                  <option value="gold_pro">Premium</option>
                  <option value="free">Gratuita</option>
          </select>
        </div>
      </div>
          </div>
        </div>

        <!-- Precio y Stock -->
        <div class="bg-white shadow-md rounded-xl p-6 border-2 border-gray-800">
          <div class="flex items-center mb-4">
            <i class="bx bx-money text-xl text-green-600 mr-2"></i>
            <h4 class="text-lg font-semibold text-gray-800">Precio y disponibilidad</h4>
    </div>

          <div class="grid grid-cols-2 gap-6">
            <div class="form-group">
              <label class="label-primary">Precio *</label>
              <input v-model="product.price" type="number" class="input-primary" placeholder="0"/>
            </div>
            <div class="form-group">
              <label class="label-primary">Stock *</label>
              <input v-model="product.stock" type="number" class="input-primary" placeholder="1"/>
            </div>
          </div>
        </div>

        <!-- Descripción -->
        <div class="bg-white shadow-md rounded-xl p-6 border-2 border-gray-800">
          <div class="flex items-center mb-4">
            <i class="bx bx-text text-xl text-purple-600 mr-2"></i>
            <h4 class="text-lg font-semibold text-gray-800">Descripción del producto</h4>
      </div>

          <div class="form-group">
            <label class="label-primary">Descripción *</label>
        <textarea
          v-model="product.description"
              rows="4"
              class="input-primary"
              placeholder="Describe las características principales del producto..."
        ></textarea>
            <p class="mt-2 text-sm text-gray-500 italic">
              Incluye detalles importantes como materiales, medidas, características especiales, etc.
            </p>
          </div>
      </div>
    </div>

      <!-- Columna derecha -->
      <div class="space-y-6">
        <!-- Atributos -->
        <div class="bg-white shadow-md rounded-xl p-6 border-2 border-gray-800">
          <div class="flex items-center mb-4">
            <i class="bx bx-list-ul text-xl text-indigo-600 mr-2"></i>
            <h4 class="text-lg font-semibold text-gray-800">Atributos</h4>
          </div>
          <div class="space-y-3">
        <div v-for="attr in requiredAttributes" :key="attr.id" class="space-y-2">
              <label class="block text-sm font-medium text-gray-700">
            {{ attr.name }}
            <span v-if="attr.required" class="text-red-500">*</span>
            <i v-if="attr.tooltip" 
                class="bx bx-info-circle ml-1 text-gray-500 cursor-help"
                :title="attr.tooltip"></i>
          </label>
          
          <!-- Input según el tipo de valor -->
          <div class="relative">
            <!-- Para atributos con valores predefinidos -->
            <select
              v-if="attr.values && attr.values.length && attr.id !== 'MODEL'"
              v-model="product.attributes[attr.id]"
                  class="select-base"
              @change="checkManualAttributeInput(attr.id)"
            >
              <option value="">Seleccionar {{ attr.name }}...</option>
              <option v-for="val in getAttributeValues(product, attr.id)" 
                      :key="val.id" 
                      :value="val.id">
                {{ val.name }}
              </option>
              <option value="manual_value">Agregar manualmente...</option>
            </select>
            
            <!-- Campo para ingresar valor manual cuando se selecciona "Agregar manualmente..." -->
            <div v-if="product.attributes[attr.id] === 'manual_value'" class="mt-2">
              <input 
                v-model="manualAttributeValues[attr.id]" 
                type="text" 
                class="input-base"
                :placeholder="`Ingresa ${attr.name} manualmente...`"
                @input="updateManualAttribute(attr.id)"
              />
            </div>
            
            <!-- Para atributos de texto libre -->
            <input 
              v-else-if="!attr.values || !attr.values.length || attr.id === 'MODEL'"
              v-model="product.attributes[attr.id]"
              type="text"
                  class="input-base"
              :placeholder="`Ingresa ${attr.name}...`"
            />
          </div>
        </div>
      </div>
    </div>

        <!-- Envío y ubicación -->
        <div class="bg-white shadow-md rounded-xl p-6 border-2 border-gray-800">
          <div class="flex items-center mb-4">
            <i class="bx bx-package text-xl text-red-600 mr-2"></i>
            <h4 class="text-lg font-semibold text-gray-800">Opciones de envío</h4>
          </div>
          <div class="space-y-3">
            <div class="flex items-center">
              <input
                type="checkbox"
                v-model="product.shipping.free"
                class="checkbox-primary"
                :disabled="product.price < 5000"
              />
              <label class="ml-2 text-sm text-gray-700">Envío gratis</label>
            </div>
            <div class="flex items-center">
              <input
                type="checkbox"
                v-model="product.shipping.local"
                class="checkbox-primary"
              />
              <label class="ml-2 text-sm text-gray-700">Permitir retiro en persona</label>
            </div>
          </div>
        </div>

        <!-- Garantía y cuotas -->
        <div class="bg-white shadow-md rounded-xl p-6 border-2 border-gray-800">
          <div class="flex items-center mb-4">
            <i class="bx bx-shield text-xl text-yellow-600 mr-2"></i>
            <h4 class="text-lg font-semibold text-gray-800">Garantía y financiación</h4>
          </div>
          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Garantía</label>
                <select v-model="product.warranty.type" class="select-base">
                  <option value="seller">Garantía del vendedor</option>
                  <option value="factory">Garantía de fábrica</option>
                  <option value="no_warranty">Sin garantía</option>
                </select>
              </div>
              <div v-if="product.warranty.type !== '6150835'">
                <label class="block text-sm font-medium text-gray-700 mb-1">Duración</label>
                <div class="grid grid-cols-2 gap-2">
                  <input 
                    v-model="product.warranty.duration"
                    type="number"
                    class="input-base"
                  />
                  <select v-model="product.warranty.unit" class="select-base">
                    <option value="days">Días</option>
                    <option value="months">Meses</option>
                    <option value="years">Años</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
    <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Cuotas</label>
                <select v-model="product.installments.quantity" class="select-base">
                  <option value="1">Sin cuotas</option>
                  <option value="3">3 cuotas</option>
                  <option value="6">6 cuotas</option>
                  <option value="12">12 cuotas</option>
                  <option value="18">18 cuotas</option>
                  <option value="24">24 cuotas</option>
                </select>
              </div>
              <div v-if="product.installments.quantity !== '1'">
                <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de cuotas</label>
                <select v-model="product.installments.type" class="select-base">
                  <option value="free">Sin interés</option>
                  <option value="with_interest">Con interés</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sección de imágenes fuera del grid principal -->
    <div class="bg-white rounded-2xl border shadow hover:shadow-md transition-shadow p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900 flex items-center">
          Imágenes del producto
        </h3>
        <div class="flex space-x-2">
          <button 
            @click="openGenerateImageModal"
            class="px-4 py-2 bg-indigo-600 text-white border-2 border-gray-800 rounded-lg hover:bg-indigo-700 transition-colors duration-200"
          >
            <i class="fas fa-robot mr-1"></i> Generar con IA
          </button>
          <button 
            @click="searchImages"
            class="px-4 py-2 bg-yellow-400 text-gray-800 border-2 border-gray-800 rounded-lg hover:bg-yellow-500 transition-colors duration-200"
          >
            <i class="fas fa-search mr-1"></i> Buscar imágenes
          </button>
        </div>
      </div>
      
      <div class="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 rounded">
        <h5 class="font-medium text-blue-800 mb-2">Recomendaciones para las imágenes:</h5>
        <ul class="text-sm text-blue-700 space-y-2">
          <li class="flex items-start">
            <i class="bx bx-check-circle text-blue-500 mt-1 mr-2"></i>
            <span>Usar fondo blanco para mejor visibilidad</span>
          </li>
          <li class="flex items-start">
            <i class="bx bx-check-circle text-blue-500 mt-1 mr-2"></i>
            <span>El producto debe ocupar aproximadamente el 95% de la foto</span>
          </li>
          <li class="flex items-start">
            <i class="bx bx-check-circle text-blue-500 mt-1 mr-2"></i>
            <span>Resolución mínima: 500x500 píxeles</span>
          </li>
          <li class="flex items-start">
            <i class="bx bx-check-circle text-blue-500 mt-1 mr-2"></i>
            <span>Resolución recomendada: 1200x1200 píxeles</span>
          </li>
        </ul>
      </div>
      
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
        <!-- Imágenes existentes -->
        <div v-for="(image, idx) in product.images" 
              :key="idx" 
              class="relative aspect-square border-2 border-black rounded-lg overflow-hidden group">
          <img 
            :src="image" 
            :alt="`Imagen ${idx + 1} de ${product.title}`"
            class="w-full h-full object-cover"
          />
          <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
            <button 
              @click="$emit('remove-image', product, idx)"
              class="bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all transform scale-90 group-hover:scale-100"
            >
              <i class="bx bx-trash"></i>
            </button>
          </div>
        </div>
        
        <!-- Área para agregar nueva imagen desde la PC -->
        <label 
          class="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-blue-400 hover:text-blue-500 transition-colors p-4"
        >
          <input 
            type="file" 
            accept="image/*" 
            class="hidden" 
            @change="uploadImage($event)"
          />
          <div class="text-center">
            <i class="bx bx-plus-circle text-4xl"></i>
            <p class="text-sm font-medium mt-2">Agregar imagen</p>
            <p class="text-xs text-gray-500 mt-1">
              Formato: JPG o PNG<br>
              Tamaño máximo: 10MB
            </p>
          </div>
        </label>
      </div>

      <!-- Agregar componente de feedback -->
      <div v-if="imageError" class="col-span-full mt-2">
        <div class="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div class="flex">
            <div class="flex-shrink-0">
              <i class="bx bx-error text-red-400 text-xl"></i>
            </div>
            <div class="ml-3">
              <h3 class="text-sm font-medium text-red-800">Error al subir la imagen</h3>
              <div class="mt-2 text-sm text-red-700">
                {{ imageError }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para generar imágenes con IA -->
    <transition name="fade">
      <div v-if="showGenerateImageModal" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-center justify-center min-h-screen px-4 text-center">
          <!-- Overlay de fondo -->
          <div class="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity" @click="showGenerateImageModal = false"></div>

          <!-- Contenedor del modal -->
          <div class="inline-block bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all max-w-lg w-full border-4 border-gray-800 relative">
            <!-- Encabezado -->
            <div class="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4 border-b-2 border-gray-800">
              <div class="flex items-center justify-between">
                <!-- Espacio a la izquierda para mantener el título centrado -->
                <div class="w-6"></div>
                
                <!-- Título centrado -->
                <h3 class="text-xl font-bold text-white text-center">Generar imagen con IA</h3>
                
                <!-- Botón de cierre a la derecha -->
                <button @click="showGenerateImageModal = false" class="text-white hover:text-gray-200 focus:outline-none">
                  <i class="fas fa-times text-lg"></i>
                </button>
              </div>
            </div>
            
            <!-- Contenido -->
            <div class="p-6 space-y-6">
              <!-- Texto informativo -->
              <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-md">
                <div class="flex">
                  <div class="flex-shrink-0">
                    <i class="fas fa-info-circle text-blue-500 mt-1"></i>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm text-blue-700">
                      Describe cómo quieres que sea la imagen. La IA utilizará la información que ya has completado 
                      sobre el producto para generar una imagen más precisa.
                      <strong class="block mt-2 text-red-600">Para la imagen principal del producto, se recomienda utilizar fondo blanco.</strong>
                    </p>
                  </div>
                </div>
              </div>
              
              <!-- Campo de texto con soporte para Enter -->
              <div>
                <label for="image-prompt" class="block text-sm font-medium text-gray-700 mb-2">Descripción de la imagen</label>
                <textarea 
                  id="image-prompt"
                  v-model="imagePrompt" 
                  rows="4" 
                  class="w-full px-4 py-2.5 bg-white border-2 border-gray-800 rounded-lg
                    focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                    hover:border-gray-600 transition-colors duration-200"
                  placeholder="Describe la imagen que deseas generar..."
                  @keyup.enter="!isGeneratingImage && imagePrompt && generateImage()"
                ></textarea>
              </div>
              
              <!-- Checkbox para fondo blanco -->
              <div class="flex items-center mt-3">
                <input 
                  type="checkbox" 
                  id="whiteBackground" 
                  v-model="useWhiteBackground" 
                  class="w-5 h-5 rounded border-2 border-gray-800 text-indigo-600"
                />
                <label for="whiteBackground" class="ml-2 text-sm text-gray-700">
                  Generar con fondo blanco
                  <span class="text-xs text-gray-500 ml-1">(recomendado para la imagen principal)</span>
                </label>
              </div>
              
              <!-- Spinner de carga -->
              <div v-if="isGeneratingImage" class="flex flex-col items-center justify-center py-6">
                <div class="w-16 h-16 border-4 border-indigo-200 border-t-4 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                <p class="text-indigo-600 font-medium">Generando imagen...</p>
                <p class="text-gray-500 text-sm mt-2">Esto puede tomar unos segundos</p>
              </div>
              
              <!-- Imágenes generadas simplificadas (sin botones encima) -->
              <div v-if="generatedImages.length > 0 && !isGeneratingImage" class="space-y-4">
                <h4 class="font-medium text-gray-800">Resultado:</h4>
                <div class="grid grid-cols-1 gap-4">
                  <div v-for="(image, index) in generatedImages" :key="index" class="relative border-2 border-gray-800 rounded-lg overflow-hidden">
                    <img :src="image.url" class="w-full h-64 object-cover" />
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Pie del modal -->
            <div class="px-6 py-4 bg-gray-50 border-t-2 border-gray-200 flex justify-end space-x-3">
              <button 
                @click="showGenerateImageModal = false" 
                class="px-4 py-2 bg-white text-gray-700 border-2 border-gray-800 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Cancelar
              </button>
              
              <!-- Botón para generar otra imagen (solo visible cuando ya hay una imagen generada) -->
              <button 
                v-if="generatedImages.length > 0 && !isGeneratingImage"
                @click="imagePrompt && generateImage()" 
                class="px-4 py-2 bg-indigo-600 text-white border-2 border-gray-800 rounded-lg hover:bg-indigo-700 transition-colors duration-200"
              >
                <i class="fas fa-sync-alt mr-2"></i> Generar otra
              </button>
              
              <!-- Botón principal (generar o guardar) -->
              <button 
                @click="generatedImages.length > 0 ? saveGeneratedImageAndClose() : generateImage()" 
                :disabled="isGeneratingImage || (!imagePrompt && generatedImages.length === 0)"
                class="px-4 py-2 border-2 border-gray-800 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                :class="generatedImages.length > 0 ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'"
              >
                <i v-if="isGeneratingImage" class="fas fa-spinner fa-spin mr-2"></i>
                <i v-else-if="generatedImages.length > 0" class="fas fa-save mr-2"></i>
                <i v-else class="fas fa-magic mr-2"></i>
                <span>{{ isGeneratingImage ? 'Generando...' : (generatedImages.length > 0 ? 'Guardar imagen' : 'Generar imagen') }}</span>
              </button>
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
import { mapActions } from 'vuex'

export default {
  name: 'ProductCardContent',
  components: {
    BaseButton,
    BaseInput
  },
  props: {
    product: {
      type: Object,
      required: true
    },
    requiredAttributes: {
      type: Array,
      default: () => []
    },
    filteredCategories: {
      type: Array,
      default: () => []
    },
    currencySymbol: {
      type: String,
      default: '$'
    },
    currencyId: {
      type: String,
      default: 'ARS'
    }
  },
  data() {
    return {
      imageError: '',
      showGenerateImageModal: false,
      imagePrompt: '',
      isGeneratingImage: false,
      generatedImages: [],
      useWhiteBackground: true,
      manualAttributeValues: {},
    }
  },
  methods: {
    ...mapActions('mercadolibre', [
      'generateImagesWithAI'
    ]),
    getAttributeValues(product, attributeId) {
      if (product.attributeValues && product.attributeValues[attributeId]) {
        return product.attributeValues[attributeId];
      }
      return [];
    },
    
    uploadImage(event) {
      const file = event.target.files[0];
      if (!file) return;
      
      // Limpiar error anterior
      this.imageError = '';
      
      // Validar que sea una imagen
      if (!file.type.match('image.*')) {
        this.imageError = 'El archivo debe ser una imagen (JPG o PNG)';
        return;
      }
      
      // Validar tamaño máximo (10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.imageError = 'La imagen no debe superar los 10MB';
        return;
      }

      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);

        // Validar dimensiones mínimas
        if (img.width < 500 || img.height < 500) {
          this.imageError = `La imagen es muy pequeña (${img.width}x${img.height}px). Debe ser al menos 500x500px`;
          return;
        }

        // Validar proporción
        const ratio = img.width / img.height;
        if (ratio < 0.9 || ratio > 1.1) {
          this.imageError = 'La imagen debe ser cuadrada (proporción 1:1)';
          return;
        }

        // Procesar imagen
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const size = 1200;
        canvas.width = size;
        canvas.height = size;

        // Fondo blanco
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);

        // Centrar y escalar
        let dx = 0, dy = 0, dWidth = size, dHeight = size;
        if (ratio > 1) {
          dHeight = size / ratio;
          dy = (size - dHeight) / 2;
        } else {
          dWidth = size * ratio;
          dx = (size - dWidth) / 2;
        }

        ctx.drawImage(img, dx, dy, dWidth, dHeight);

        canvas.toBlob((blob) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.$emit('add-image', this.product, e.target.result);
        event.target.value = '';
            this.imageError = ''; // Limpiar error si todo sale bien
          };
          reader.readAsDataURL(blob);
        }, 'image/jpeg', 0.9);
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        this.imageError = 'No se pudo procesar la imagen. Intenta con otra.';
      };

      img.src = objectUrl;
    },

    handleLocalPickupChange(event) {
      if (!event.target.checked) {
        // Si se desactiva el retiro en persona, limpiar datos relacionados
        this.product.location = {
          address: '',
          zipCode: '',
          stateId: '',
          cityId: ''
        };
      }
    },

    openGenerateImageModal() {
      this.showGenerateImageModal = true;
      this.generatedImages = [];
      this.imagePrompt = '';
    },
    
    async generateImage() {
      if (!this.imagePrompt) return;
      
      this.isGeneratingImage = true;
      
      try {
        // Preparar información del producto para enriquecer el prompt
        const productInfo = {
          title: this.product.title,
          brand: this.getBrandName(),
          color: this.getColorName(),
          gender: this.getGenderName(),
          model: this.getModelName()
        };
        
        const images = await this.generateImagesWithAI({
          prompt: this.imagePrompt,
          productInfo,
          useWhiteBackground: this.useWhiteBackground
        });
        
        this.generatedImages = images;
      } catch (error) {
        console.error('Error al generar imagen:', error);
      } finally {
        this.isGeneratingImage = false;
      }
    },
    
    addGeneratedImage(image) {
      // Añadir la imagen a product.images para visualización inmediata
      if (!this.product.images) {
        this.product.images = [];
      }
      this.product.images.push(image.url);
      
      // Preparar los attributes con valores manuales
      const attributes = { ...this.product.attributes };
      for (const [key, value] of Object.entries(attributes)) {
        if (value === 'manual_value') {
          attributes[key] = this.manualAttributeValues[key] || '';
        }
      }
      
      // También actualizar pictures para asegurar la coherencia con el backend
      this.$emit('update-product', {
        ...this.product,
        attributes,
        pictures: [...(this.product.pictures || []), { source: image.url }]
      });
      
      this.showGenerateImageModal = false;
    },
    
    getBrandName() {
      // Si attributes es un objeto y no un array
      if (this.product.attributes && typeof this.product.attributes === 'object' && !Array.isArray(this.product.attributes)) {
        return this.product.attributes['BRAND'] || '';
      }
      // Mantener la compatibilidad para cuando es un array
      const brandAttr = (Array.isArray(this.product.attributes) ? this.product.attributes : [])
        .find(attr => attr.id === 'BRAND');
      return brandAttr?.value_name || '';
    },
    
    getColorName() {
      // Si attributes es un objeto y no un array
      if (this.product.attributes && typeof this.product.attributes === 'object' && !Array.isArray(this.product.attributes)) {
        return this.product.attributes['COLOR'] || '';
      }
      // Mantener la compatibilidad para cuando es un array
      const colorAttr = (Array.isArray(this.product.attributes) ? this.product.attributes : [])
        .find(attr => attr.id === 'COLOR');
      return colorAttr?.value_name || '';
    },
    
    getGenderName() {
      // Si attributes es un objeto y no un array
      if (this.product.attributes && typeof this.product.attributes === 'object' && !Array.isArray(this.product.attributes)) {
        return this.product.attributes['GENDER'] || '';
      }
      // Mantener la compatibilidad para cuando es un array
      const genderAttr = (Array.isArray(this.product.attributes) ? this.product.attributes : [])
        .find(attr => attr.id === 'GENDER');
      return genderAttr?.value_name || '';
    },
    
    getModelName() {
      // Si attributes es un objeto y no un array
      if (this.product.attributes && typeof this.product.attributes === 'object' && !Array.isArray(this.product.attributes)) {
        return this.product.attributes['MODEL'] || '';
      }
      // Mantener la compatibilidad para cuando es un array
      const modelAttr = (Array.isArray(this.product.attributes) ? this.product.attributes : [])
        .find(attr => attr.id === 'MODEL');
      return modelAttr?.value_name || '';
    },

    searchImages() {
      this.$emit('open-image-search', this.product);
    },

    saveAndGenerateAnother(image) {
      // Añadir la imagen a product.images para visualización inmediata
      if (!this.product.images) {
        this.product.images = [];
      }
      this.product.images.push(image.url);
      
      // Preparar los attributes con valores manuales
      const attributes = { ...this.product.attributes };
      for (const [key, value] of Object.entries(attributes)) {
        if (value === 'manual_value') {
          attributes[key] = this.manualAttributeValues[key] || '';
        }
      }
      
      // También actualizar pictures para asegurar la coherencia con el backend
      this.$emit('update-product', {
        ...this.product,
        attributes,
        pictures: [...(this.product.pictures || []), { source: image.url }]
      });
      
      // Limpiar las imágenes generadas para preparar para una nueva generación
      this.generatedImages = [];
      
      // Iniciar una nueva generación de imagen
      this.generateImage();
    },

    // Método nuevo para guardar la imagen generada y cerrar el modal
    saveGeneratedImageAndClose() {
      if (this.generatedImages.length > 0) {
        const image = this.generatedImages[0]; // Tomar la primera imagen generada
        
        // Añadir la imagen a product.images para visualización inmediata
        if (!this.product.images) {
          this.product.images = [];
        }
        this.product.images.push(image.url);
        
        // Preparar los attributes con valores manuales
        const attributes = { ...this.product.attributes };
        for (const [key, value] of Object.entries(attributes)) {
          if (value === 'manual_value') {
            attributes[key] = this.manualAttributeValues[key] || '';
          }
        }
        
        // También actualizar pictures para asegurar la coherencia con el backend
        this.$emit('update-product', {
          ...this.product,
          attributes,
          pictures: [...(this.product.pictures || []), { source: image.url }]
        });
        
        // Cerrar el modal
        this.showGenerateImageModal = false;
      }
    },

    checkManualAttributeInput(attributeId) {
      if (this.product.attributes[attributeId] === 'manual_value') {
        this.manualAttributeValues[attributeId] = '';
      }
    },

    updateManualAttribute(attributeId) {
      // No modificamos product.attributes[attributeId], solo mantenemos el valor en manualAttributeValues
      // Al enviar los datos, fusionaremos los valores de attributes y manualAttributeValues
    },
    
    // Método para obtener el valor real de un atributo, sea de la lista o manual
    getActualAttributeValue(attributeId) {
      if (this.product.attributes[attributeId] === 'manual_value') {
        return this.manualAttributeValues[attributeId] || '';
      }
      return this.product.attributes[attributeId] || '';
    },
  },
  created() {
    // Asegurarse de que los valores por defecto estén establecidos
    if (!this.product.shipping) {
      this.product.shipping = {
        mode: 'me2',
        free: false,
        local: false // Retiro en persona desactivado por defecto
      };
    }
  }
}
</script>

<style scoped>
.form-group {
  @apply space-y-2;
}

.label-primary {
  @apply block text-sm font-medium text-gray-700;
}

.input-primary {
  @apply w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg
  focus:ring-2 focus:ring-blue-500 focus:border-blue-500
  hover:border-gray-400 transition-colors duration-200;
}

.select-primary {
  @apply w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg
  appearance-none cursor-pointer
  focus:ring-2 focus:ring-blue-500 focus:border-blue-500
  hover:border-gray-400 transition-colors duration-200;
}

.checkbox-primary {
  @apply w-5 h-5 rounded border-2 border-gray-300 
  text-blue-600 focus:ring-blue-500 transition-colors duration-200;
}

/* Mantener estilos existentes para números */
input[type="number"] {
  -moz-appearance: textfield;
}

input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Modificar los estilos base de inputs y selects */
.input-base, .select-base {
  @apply w-full px-4 py-2.5 
  bg-white 
  border-2 border-gray-800 
  rounded-lg
  focus:ring-2 focus:ring-blue-500 focus:border-blue-500
  hover:border-gray-600 
  transition-colors duration-200;
}

.select-base {
  @apply appearance-none cursor-pointer pr-10;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
}

/* Asegurarse que los inputs en los atributos y garantía usen estos estilos */
.form-group input,
.form-group select {
  @apply border-2 border-gray-800 rounded-lg;
}

/* Estilo específico para el grid de garantía y cuotas */
.grid-cols-2 input,
.grid-cols-2 select {
  @apply border-2 border-gray-800 rounded-lg;
}

/* Mantener los estilos para números */
input[type="number"] {
  -moz-appearance: textfield;
}

input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style> 