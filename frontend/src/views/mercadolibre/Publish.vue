<template>
  <div class="max-w-7xl mx-auto p-6" @click="closeAllDropdowns">
    <!-- Reemplazar el header existente por el nuevo componente -->
    <PublishHeader 
      :selectedAssistant="selectedAssistant"
      :isLoading="isLoadingAssistant"
    />
    
    <!-- Reemplazar con el componente NoAssistantAlert -->
    <NoAssistantAlert 
      v-if="!selectedAssistant && !isLoadingAssistant"
      @configure="goToAssistantConfig"
    />
    
    <!-- Reemplazar la sección del formulario con el nuevo componente -->
    <ProductForm
      :disabled="!selectedAssistant && !isLoadingAssistant"
      :isAddingProduct="isAddingProduct"
      :maxReached="products.length >= 10"
      :initialExpanded="showExpandedForm"
      :initialReviewAlert="showReviewAlert"
      :value="newProduct"
      :description="newProductDescription"
      @update:value="newProduct = $event"
      @update:description="newProductDescription = $event"
      @toggle-expanded="showExpandedForm = $event"
      @update:review-alert="showReviewAlert = $event"
      @add-product="addProduct"
    />

    <!-- Reemplazar la sección de lista de productos -->
    <ProductList 
      :products="products"
      @toggle-product="toggleProduct"
      @remove-product="removeProduct"
      @toggle-ready-to-publish="toggleReadyToPublish"
      @validate-product="validateProductForPublish"
    >
      <template #product-content="{ product, index }">
        <ProductCardContent 
          :product="product"
          :required-attributes="requiredAttributes"
          :filtered-categories="filteredCategories(product)"
          :currency-symbol="userCurrency.currency_symbol"
          :currency-id="userCurrency.currency_id"
          @search-categories="searchCategories"
          @show-categories="showCategoryDropdown"
          @select-category="selectCategory"
          @open-image-search="openImageSearch"
          @remove-image="(product, imageIndex) => removeImage(product, imageIndex)"
          @add-image="(product, imageUrl) => addImageFromLocal(product, imageUrl)"
        />
                </template>
    </ProductList>

    <!-- Reemplazar la sección de IA y Publicación -->
    <PublishSection
      :total-products="products.length"
      :ready-to-publish-count="readyToPublishCount"
      :pending-count="pendingCount"
      :error-count="errorCount"
      :is-publishing="isPublishing"
      :publishing-progress="publishingProgress"
      :published-count="publishedCount"
      :total-products-to-publish="totalProductsToPublish"
      :show-publish-error="showPublishError"
      :publish-error-message="publishErrorMessage"
      @publish-products="publishProducts"
    />

    <ImageSearch 
      :show="showImageSearch" 
      :product-title="currentEditingProduct?.title || ''"
      @close="showImageSearch = false"
      @images-selected="addImagesFromSearch"
    />

    <SuccessModal 
      :show="showSuccessModal"
      @confirm="handlePublishSuccess"
    />
  </div>
</template>
    
<script>
import { mapState, mapGetters, mapActions } from 'vuex';
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import HelpButton from '@/components/ui/HelpButton.vue'
import ImageSearch from '../../components/ImageSearch.vue';
import PublishHeader from '../../components/mercadolibre/PublishHeader.vue';
import NoAssistantAlert from '../../components/mercadolibre/NoAssistantAlert.vue';
import ProductForm from '../../components/mercadolibre/ProductForm.vue';
import ProductList from '../../components/mercadolibre/ProductList.vue';
import ProductCardContent from '../../components/mercadolibre/ProductCardContent.vue';
import PublishSection from '../../components/mercadolibre/PublishSection.vue';
import SuccessModal from '../../components//ui/SuccessModal.vue'
import { reactive } from 'vue';
    
export default {
  components: {
    BaseButton,
    BaseInput,
    HelpButton,
    ImageSearch,
    PublishHeader,
    NoAssistantAlert,
    ProductForm,
    ProductList,
    ProductCardContent,
    PublishSection,
    SuccessModal
  },
  data() {
    return {
      newProduct: '',
      newProductDescription: '',
      products: [],
      showReviewAlert: true,
      showExpandedForm: false,
      defaultProduct: {
        title: '',
        category: '',
        price: 1000,
        stock: 1,
        condition: 'new',
        description: '',
        attributes: {},
        customAttributes: {},
        customValues: {},
        shipping: {
          mode: 'me2',
          free: false,
          local: false,
          logistic_type: 'drop_off',
          store_pick_up: false
        },
        location: {
          address: '',
          zipCode: '',
          neighborhoodId: '',
          cityId: '',
          stateId: '',
          country: {
            id: 'AR'
          }
        },
        videoId: '',
        warranty: {
          type: 'seller',
          duration: 1,
          unit: 'months'
        },
        installments: {
          quantity: '12',
          type: 'free'
        },
        listingType: 'gold_special',
        images: [],
        status: 'pendiente',
        categorySearch: '',
        categoryPlaceholder: '',
        showCategories: false,
        visible: false,
        isCollapsed: false,
        id: Date.now(),
        readyToPublish: false,
        sale_terms: [],
        showVideo: false
      },
      mlChannel: null,
      assistants: [],
      isLoadingAssistant: true,
      loadingStates: {},
      isAddingProduct: false,
      showImageSearch: false,
      currentEditingProduct: null,
      showSuccessModal: false,
      publishedProducts: []
    }
  },

  computed: {
    ...mapState('mercadolibre', [
      'loading',
      'error',
      'categories',
      'listingTypes',
      'requiredAttributes',
      'validationErrors',
      'userCurrency'
    ]),
    ...mapGetters('mercadolibre', [
      'getCategoryPrediction'
    ]),
    hasReadyProducts() {
      return this.products.length > 0;
    },
    generationProgress() {
      const readyProducts = this.products.filter(p => p.status === 'listo');
      return readyProducts.length / this.products.length * 100;
    },
    selectedAssistant() {
      if (this.mlChannel?.config?.selectedAssistant) {
        return this.assistants.find(a => a.id === this.mlChannel.config.selectedAssistant) || null;
      }
      return null;
    },
    hasConfiguredAssistant() {
      return !!this.mlChannel?.config?.selectedAssistant;
    },
    readyToPublishCount() {
      return this.products.filter(p => p.readyToPublish).length;
    },
    pendingCount() {
      return this.products.filter(p => p.status === 'pendiente' || p.status === 'generando').length;
    },
    errorCount() {
      return this.products.filter(p => p.status === 'error').length;
    },
    isPublishing() {
      return this.products.some(p => p.status === 'generando');
    },
    publishingProgress() {
      const readyProducts = this.products.filter(p => p.status === 'listo');
      return readyProducts.length / this.products.length * 100;
    },
    publishedCount() {
      return this.products.filter(p => p.status === 'publicado').length;
    },
    totalProductsToPublish() {
      return this.products.length;
    },
    showPublishError() {
      return this.errorCount > 0;
    },
    publishErrorMessage() {
      const errorProduct = this.products.find(p => p.status === 'error');
      return errorProduct ? errorProduct.error : '';
    }
  },

  methods: {
    ...mapActions('mercadolibre', [
      'fetchCategories',
      'fetchListingTypes',
      'predictCategory',
      'fetchRequiredAttributes',
      'validateProduct',
      'generateDescription',
      'publishProduct',
      'fetchUserCurrency',
      'autoCompleteProductData'
    ]),

    getStatusClass(status) {
      return {
        'pendiente': 'bg-yellow-400 text-black',
        'generando': 'bg-blue-400 text-black',
        'listo': 'bg-green-400 text-black'
      }[status] || 'bg-gray-400 text-black';
    },

    getStatusText(status) {
      return {
        'pendiente': 'Pendiente',
        'generando': 'Generando...',
        'listo': 'Listo'
      }[status] || status;
    },

    async addProduct() {
      if (!this.newProduct.trim() || this.isAddingProduct) return;
      
      this.isAddingProduct = true;
      
      try {
        const prediction = await this.predictCategory(this.newProduct);
        
        // Crear una copia profunda del defaultProduct
        const product = JSON.parse(JSON.stringify({
          ...this.defaultProduct,
          title: this.newProduct,
          description: this.newProductDescription.trim(),
          category: prediction?.categoryId || '',
          predictedCategory: prediction,
          isCollapsed: false,
          id: Date.now(),
          isNew: true,
          attributes: {},
          customAttributes: {},
          customValues: {},
          attributeValues: {},
          shipping: {
            free: false,
            local: true
          },
          images: [],
          warranty: {
            type: '',
            duration: 1,
            unit: 'months'
          },
          installments: {
            quantity: '12',
            type: 'free'
          }
        }));

        if (product.category) {
          await this.fetchRequiredAttributes(product.category);
          await this.initializeAttributeValues(product);
        }

        await this.autoCompleteProduct(product);

        this.products.push(product);
        this.newProduct = '';
        this.newProductDescription = '';
        
        // Desplazarse al nuevo producto
        this.$nextTick(() => {
          // Eliminar la clase isNew después de 2 segundos
          setTimeout(() => {
            product.isNew = false;
          }, 2000);
          
          // Desplazarse al nuevo producto con animación suave
          const lastElement = document.querySelector('.highlight-new');
          if (lastElement) {
            lastElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });

      } catch (error) {
        console.error('Error al predecir categoría:', error);
      } finally {
        this.isAddingProduct = false;
      }
    },

    async initializeAttributeValues(product) {
      // Inicializar las estructuras si no existen
      if (!product.attributeValues) {
        product.attributeValues = {};
      }
      if (!product.customValues) {
        product.customValues = {};
      }

      // Copiar los valores originales para cada atributo
      this.requiredAttributes.forEach(attr => {
        if (attr.values?.length) {
          // Crear una copia profunda de los valores originales
          const originalValues = JSON.parse(JSON.stringify(attr.values));
          
          // Asignar los valores al producto específico
          product.attributeValues[attr.id] = originalValues;
          
          // Inicializar array de valores personalizados
          product.customValues[attr.id] = [];
        }
      });

      await this.autoFillAttributes(product);
    },

    async autoFillAttributes(product) {
      if (!product.category || !this.requiredAttributes.length) return;

      // Autocompletar atributos requeridos
      this.requiredAttributes.forEach(attr => {
        if (!product.attributes[attr.id] && attr.values?.length) {
          product.attributes[attr.id] = attr.values[0].id;
        }
      });
    },

    async validateAndPublish(index) {
      const product = this.products[index];
      try {
        const mlProduct = {
          ...product,
          currency_id: this.userCurrency.id
        };
        await this.validateProduct(mlProduct);
        
        // Generar descripción si no existe
        if (!product.description) {
          product.description = await this.generateDescription(product);
        }

        // Generar imágenes si no hay
        if (!product.images.length) {
          product.images = await this.generateImages(product);
        }

        // Publicar producto
        const result = await this.publishProduct(product);
        product.status = 'publicado';
        product.mlId = result.id;

      } catch (error) {
        product.status = 'error';
        product.error = error.message;
      }
    },

    removeProduct(index) {
      this.products.splice(index, 1);
    },

    async generateDetails(index) {
      const product = this.products[index];
      product.status = 'generando';
      
      // Aquí irá la lógica de generación con IA
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulación
      
      product.status = 'listo';
    },

    async generateAllProducts() {
      for (let i = 0; i < this.products.length; i++) {
        if (this.products[i].status === 'pendiente') {
          await this.generateDetails(i);
        }
      }
    },

    async publishProducts() {
      if (this.isPublishing) {
        console.log('Ya hay una publicación en progreso');
        return;
      }
      
      const readyProducts = this.products.filter(p => p.readyToPublish);
      
      if (readyProducts.length === 0) {
        return;
      }
      
      let successCount = 0;
      let errorCount = 0;
      const totalToPublish = readyProducts.length;
      
      this.isPublishing = true;
      this.publishingProgress = 0;
      this.publishedCount = 0;
      this.totalProductsToPublish = totalToPublish;
      this.showPublishError = false;
      this.publishErrorMessage = '';
      
      for (const [index, product] of readyProducts.entries()) {
        try {
          const originalIndex = this.products.findIndex(p => p.id === product.id);
          if (originalIndex === -1) continue;
          
          const updatingProduct = { 
            ...this.products[originalIndex], 
            status: 'generando',
            statusMessage: 'Publicando en MercadoLibre...'
          };
          this.products.splice(originalIndex, 1, updatingProduct);
          
          // Validación de envío gratis
          if (product.shipping.free && product.price < 5000) {
            throw new Error('El precio es muy bajo para ofrecer envío gratis');
          }

          // Preparar datos para MercadoLibre
          const mlProduct = {
            title: product.title,
            category_id: product.category,
            price: product.price,
            currency_id: this.userCurrency.currency_id,
            available_quantity: product.stock,
            buying_mode: "buy_it_now",
            condition: product.condition,
            listing_type_id: product.listingType,
            description: product.description,
            sale_terms: [
              {
                id: "WARRANTY_TYPE",
                value_id: product.warranty.type,
                value_name: this.getWarrantyName(product.warranty.type)
              },
              {
                id: "WARRANTY_TIME",
                value_name: `${product.warranty.duration} ${product.warranty.unit}`
              }
            ],
            attributes: this.formatAttributes(product.attributes),
            pictures: this.formatPictures(product.images),
            shipping: {
              mode: "me2",
              free_shipping: product.price >= 5000 ? product.shipping.free : false,
              local_pick_up: product.shipping.local
            }
          };

          // Agregar ubicación solo si hay retiro en persona
          if (product.shipping.local) {
            mlProduct.location = {
              address_line: product.location.address,
              zip_code: product.location.zipCode,
              neighborhood: {
                id: product.location.neighborhoodId
              },
              city: {
                id: product.location.cityId
              },
              state: {
                id: product.location.stateId
              },
              country: {
                id: "AR"
              }
            };
          }

          // Agregar video si existe
          if (product.videoId) {
            mlProduct.video_id = product.videoId;
          }

          // Para debug
          console.log('Pictures:', JSON.stringify(mlProduct.pictures, null, 2));
          
          const response = await this.$store.dispatch('mercadolibre/publishProduct', mlProduct);
          
          const updatedProduct = { 
            ...this.products[originalIndex], 
            status: 'listo',
            mlId: response.id,
            mlUrl: response.permalink,
            publishedAt: new Date().toISOString(),
            statusMessage: 'Publicado exitosamente'
          };
          
          this.products.splice(originalIndex, 1, updatedProduct);
          successCount++;
          this.publishedCount = successCount;
          
        } catch (error) {
          console.error('Error completo:', error);
          
          const originalIndex = this.products.findIndex(p => p.id === product.id);
          
          if (originalIndex !== -1) {
            const errorMessage = this.getErrorMessage(error);
            
            const failedProduct = { 
              ...this.products[originalIndex], 
              status: 'error',
              error: errorMessage,
              statusMessage: 'Error al publicar'
            };
            
            this.products.splice(originalIndex, 1, failedProduct);
          }
          
          errorCount++;
        }
        
        // Actualizar progreso
        this.publishingProgress = Math.round(((index + 1) / totalToPublish) * 100);
      }
      
      // Actualizar estado final
      this.isPublishing = false;
      
      // Mostrar resumen
      if (successCount > 0 && errorCount === 0) {
        // Guardamos los productos publicados
        this.publishedProducts = this.products.filter(p => p.status === 'listo');
        // Mostramos el modal
        this.showSuccessModal = true;
      } else if (successCount > 0 && errorCount > 0) {
        this.showPublishError = true;
        this.publishErrorMessage = `${errorCount} productos no pudieron ser publicados. Verifica los errores y vuelve a intentar.`;
      } else if (errorCount > 0) {
        this.showPublishError = true;
        this.publishErrorMessage = 'No se pudo publicar ningún producto. Verifica los errores y vuelve a intentar.';
      }
    },

    // Método auxiliar para obtener el mensaje de error
    getErrorMessage(error) {
      if (error.response?.data?.message) {
        return error.response.data.message;
      }
      if (error.response?.data?.error) {
        return error.response.data.error;
      }
      if (error.message) {
        return error.message;
      }
      return 'Error desconocido al publicar';
    },

    addVariant(product) {
      if (!product.variants) {
        product.variants = [];
      }
      product.variants.push({
        color: '',
        size: '',
        stock: 0
      });
    },

    removeVariant(product, index) {
      product.variants.splice(index, 1);
    },

    addImage(product) {
      if (!product.images) {
        product.images = [];
      }
      // Aquí irá la lógica de carga de imágenes
    },

    toggleProduct(index) {
      this.products[index].isCollapsed = !this.products[index].isCollapsed;
    },

    removeImage(product, imageIndex) {
      if (product.images && product.images.length > imageIndex) {
        product.images.splice(imageIndex, 1);
      }
    },

    async handleCategoryChange(product) {
      if (!product.category) return;
      
      try {
        // Limpiar atributos anteriores
        product.attributes = {};
        
        // Cargar nuevos atributos requeridos
        await this.fetchRequiredAttributes(product.category);
        
        // Autocompletar atributos
        const index = this.products.findIndex(p => p === product);
        if (index !== -1) {
          await this.autoFillAttributes(index);
        }
      } catch (error) {
        console.error('Error al cambiar categoría:', error);
      }
    },

    generateProductDescription(product) {
      // Implementa la lógica para generar una descripción del producto
    },

    searchCategories(product) {
      product.showCategories = true;
      // La búsqueda se maneja en filteredCategories
    },

    showCategoryDropdown(product) {
      // Cerrar otros dropdowns primero
      this.products.forEach(p => {
        if (p !== product) p.showCategories = false;
      });
      product.showCategories = true;
      product.categorySearch = ''; // Limpiamos la búsqueda al abrir el dropdown
    },

    selectCategory(product, category) {
      // Guardar la categoría actual 
      const oldCategory = product.category;
      
      // Actualizar categoría
      product.category = category.id;
      
      // Actualizar el placeholder con el nombre de la categoría seleccionada
      product.categoryPlaceholder = category.name;
      
      // Mantener dropdown abierto
      product.showCategories = true;
      
      // Ejecutar cambio de categoría si cambió
      if (oldCategory !== product.category) {
        this.handleCategoryChange(product);
      }
    },

    filteredCategories(product) {
      if (!product.categorySearch) {
        // Mostrar todas las categorías cuando no hay búsqueda
        return this.categories;
      }
      
      // Filtrar por término de búsqueda
      const search = product.categorySearch.toLowerCase();
      return this.categories.filter(category => 
        category.name.toLowerCase().includes(search)
      );
    },

    // Agregar método para cerrar dropdowns al hacer clic fuera
    closeAllDropdowns(event) {
      if (!event.target.closest('.relative')) {
        this.products.forEach(product => {
          product.showCategories = false;
        });
      }
    },

    openImageUpload(product) {
      const input = this.$refs[`fileInput-${product.id}`][0];
      input.click();
    },

    async handleFileSelect(event, product) {
      const files = Array.from(event.target.files);
      await this.processImages(files, product);
      event.target.value = ''; // Limpiar input
    },

    async handleDrop(event, product) {
      const files = Array.from(event.dataTransfer.files).filter(file => 
        file.type.startsWith('image/')
      );
      await this.processImages(files, product);
    },

    async processImages(files, product) {
      if (!product.images) {
        product.images = [];
      }

      // Limitar a 10 imágenes
      const remainingSlots = 10 - product.images.length;
      const filesToProcess = files.slice(0, remainingSlots);

      for (const file of filesToProcess) {
        try {
          const url = await this.readFileAsDataURL(file);
          product.images.push({
            url,
            file,
            uploading: false
          });
        } catch (error) {
          console.error('Error procesando imagen:', error);
        }
      }
    },

    readFileAsDataURL(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    },

    setMainImage(product, index) {
      const image = product.images.splice(index, 1)[0];
      product.images.unshift(image);
    },

    handleAttributeChange(event, product, attr) {
      const value = event.target.value;
      if (value === 'custom') {
        if (!product.customAttributes) {
          product.customAttributes = {};
        }
        if (!product.attributeValues[attr.id]) {
          // Asegurarnos de que el producto tenga su propia copia de valores
          product.attributeValues[attr.id] = JSON.parse(JSON.stringify(attr.values || []));
        }
        product.customAttributes[attr.id] = '';
      }
    },

    addCustomValue(product, attr) {
      const customValue = product.customAttributes[attr.id];
      if (!customValue) return;

      if (!product.attributeValues[attr.id]) {
        product.attributeValues[attr.id] = [];
      }
      if (!product.customValues[attr.id]) {
        product.customValues[attr.id] = [];
      }

      const newValue = {
        id: `custom_${Date.now()}_${product.id}`,
        name: customValue,
        custom: true
      };

      product.customValues[attr.id].push(newValue);
      product.attributeValues[attr.id].push(newValue);

      product.attributes[attr.id] = newValue.id;
      product.customAttributes[attr.id] = '';
    },

    cancelCustomValue(product, attr) {
      product.attributes[attr.id] = '';
      product.customAttributes[attr.id] = '';
    },

    getWarrantyText(warranty) {
      if (!warranty.type) return null;
      
      const duration = warranty.duration;
      const unit = warranty.unit === 'months' ? 
        (duration === 1 ? 'mes' : 'meses') : 
        warranty.unit === 'years' ? 
          (duration === 1 ? 'año' : 'años') : 
          'días';
      
      return `${duration} ${unit}`;
    },

    findAssistantById(id) {
      const assistants = this.$store.state.assistant.assistants;
      return assistants.find(a => a.id === id) || null;
    },
    
    goToAssistantConfig() {
      this.$router.push('/mercadolibre/config');
    },
    async loadConfig() {
      try {
        this.isLoadingAssistant = true;
        
        const mlConfig = await this.$store.dispatch('channel/getMercadoLibreConfig');
        if (mlConfig) {
          this.mlChannel = mlConfig;
        }
        
        await this.$store.dispatch("assistant/getAllAssistants");
        this.assistants = this.$store.getters["assistant/getAssistants"];
        
      } catch (error) {
        console.error('Error al cargar la configuración:', error);
      } finally {
        this.isLoadingAssistant = false;
      }
    },
    // Asegúrate de cargar la información del canal y asistentes al iniciar
    async mounted() {
      await this.$store.dispatch('channel/getMercadoLibreChannel');
      await this.$store.dispatch('assistant/fetchAssistants');
      // otros métodos de inicialización que ya tengas
    },

    async autoCompleteProduct(product) {
      const productId = product.id || this.products.indexOf(product);
      
      if (!product.title) {
        return;
      }
      
      try {
        // Usar el objeto loadingStates para seguimiento
        this.loadingStates[productId] = true;
        
        const completedData = await this.$store.dispatch('mercadolibre/autoCompleteProductData', {
          title: product.title,
          attributes: product.attributes,
          description: product.description,
          category: product.category
        });
        
        // Aplicar los datos completados al producto
        this.applyAutoCompletedData(product, completedData);

        console.log('Producto autocompletado:', product);
        
      } catch (error) {
        console.error('Error al autocompletar:', error);
      } finally {
        this.loadingStates[productId] = false;
      }
    },

    applyAutoCompletedData(product, data) {
      // Verificar que tenemos datos para aplicar
      if (!data || typeof data !== 'object') {
        console.warn('No hay datos válidos para autocompletar');
        return;
      }

      // --- Atributos básicos ---
      
      // Actualizar título si hay sugerido
      if (data.suggestedTitle) {
        product.title = data.suggestedTitle;
      }
      
      // Actualizar descripción si hay sugerida
      if (data.suggestedDescription) {
        product.description = data.suggestedDescription;
      }
      
      // Actualizar precio sugerido
      if (data.suggestedPrice) {
        const priceMatch = data.suggestedPrice.toString().match(/[\d,.]+/);
        if (priceMatch) {
          const price = parseFloat(priceMatch[0].replace(/,/g, ''));
          if (!isNaN(price)) {
            product.price = price;
          }
        }
      }
      
      // Actualizar condición
      if (data.condition) {
        product.condition = data.condition === 'new' ? 'new' : 'used';
      }
      
      // Actualizar categoría
      if (data.category && !product.category) {
        const category = this.categories.find(c => 
          c.name.toLowerCase().includes(data.category.toLowerCase())
        );
        if (category) {
          this.selectCategory(product, category);
        }
      }
      
      if (data.warrantyType) {
        product.warranty.type = data.warrantyType;
      }
      
      if (data.warrantyDuration) {
        const duration = parseInt(data.warrantyDuration);
        product.warranty.duration = duration;
      }
      
      // --- Autocompletar atributos específicos ---
      if (data.additionalAttributes && typeof data.additionalAttributes === 'object') {
        // Procesamos cada atributo adicional
        Object.entries(data.additionalAttributes).forEach(([key, value]) => {
          if (!value) return; // Ignorar valores vacíos
          
          // Buscar el atributo correspondiente en los atributos requeridos
          this.autoCompleteSpecificAttribute(product, key, value);
        });
      }

      // Procesamos explícitamente los atributos comunes si existen en los datos
      if (data.brand) this.autoCompleteSpecificAttribute(product, 'BRAND', data.brand);
      if (data.model) this.autoCompleteSpecificAttribute(product, 'MODEL', data.model);
      if (data.color) this.autoCompleteSpecificAttribute(product, 'COLOR', data.color);
      if (data.size) this.autoCompleteSpecificAttribute(product, 'SIZE', data.size);
      if (data.gender) this.autoCompleteSpecificAttribute(product, 'GENDER', data.gender);
      
      
      console.log('Datos aplicados al producto:', {
        titulo: product.title,
        descripcion: product.description ? (product.description.substring(0, 50) + '...') : '',
        precio: product.price,
        atributos: Object.keys(product.attributes)
      });

      return product;
    },
    
    // Método para autocompletar un atributo específico
    autoCompleteSpecificAttribute(product, attributeKey, attributeValue) {
      // Si no hay valor o no hay atributos requeridos, no hacemos nada
      if (!attributeValue || !this.requiredAttributes || !this.requiredAttributes.length) {
        return;
      }
      
      console.log(`Intentando autocompletar ${attributeKey}=${attributeValue}`);
      
      // Normalizar la clave del atributo
      const normalizedKey = attributeKey.toUpperCase();
      
      // Buscar el atributo directamente por ID
      let attributeFound = this.requiredAttributes.find(attr => attr.id === normalizedKey);
      
      // Si no se encuentra por ID, intentar por nombre (para claves como "marca", "color", etc.)
      if (!attributeFound) {
        const mappings = {
          'MARCA': 'BRAND',
          'COLOR': 'COLOR',
          'TALLE': 'SIZE',
          'TAMAÑO': 'SIZE',
          'GÉNERO': 'GENDER',
          'GENERO': 'GENDER',
          'MODELO': 'MODEL'
        };
        
        // Verificar si es una clave en español y convertirla
        const mappedKey = mappings[normalizedKey] || normalizedKey;
        attributeFound = this.requiredAttributes.find(attr => attr.id === mappedKey);
      }
      
      // Si encontramos el atributo
      if (attributeFound) {
        console.log(`Atributo encontrado: ${attributeFound.id}`);
        
        // Si el atributo tiene valores predefinidos
        if (attributeFound.values && attributeFound.values.length) {
          // Inicializar attributeValues si es necesario
          if (!product.attributeValues[attributeFound.id]) {
            product.attributeValues[attributeFound.id] = [...attributeFound.values];
          }
          
          // Buscar coincidencia de valor
          const valueLower = attributeValue.toLowerCase();
          let valueFound = product.attributeValues[attributeFound.id].find(val => 
            val.name.toLowerCase() === valueLower
          );
          
          // Si no hay coincidencia exacta, buscar coincidencia parcial
          if (!valueFound) {
            valueFound = product.attributeValues[attributeFound.id].find(val => 
              val.name.toLowerCase().includes(valueLower) || 
              valueLower.includes(val.name.toLowerCase())
            );
          }
          
          if (valueFound) {
            // Asignar el valor encontrado
            product.attributes[attributeFound.id] = valueFound.id;
            console.log(`✅ Asignado ${attributeFound.id}=${valueFound.name} (${valueFound.id})`);
          } else {
            // Crear valor personalizado
            console.log(`❌ No se encontró valor para ${attributeFound.id}=${attributeValue}`);
          }
        } else {
          // Para atributos de texto libre
          product.attributes[attributeFound.id] = attributeValue;
          console.log(`✅ Asignado texto libre ${attributeFound.id}=${attributeValue}`);
        }
      } else {
        console.log(`❌ No se encontró el atributo ${attributeKey}`);
      }
    },
    

    openImageSearch(product) {
      this.currentEditingProduct = product;
      this.showImageSearch = true;
    },
    
    addImagesFromSearch(imageUrls) {
      if (!this.currentEditingProduct || !imageUrls.length) return;
      
      // Si el producto no tiene un array de imágenes, crearlo
      if (!this.currentEditingProduct.images) {
        this.currentEditingProduct.images = [];
      }
      
      // Agregar las imágenes seleccionadas
      this.currentEditingProduct.images = [
        ...this.currentEditingProduct.images,
        ...imageUrls
      ];
      
      // Actualizar estado
      this.showImageSearch = false;
      this.currentEditingProduct = null;
    },

    updateProductWithAI(product) {
      console.log('Actualizar producto con IA:', product);
      // Implementar lógica de actualización
    },

    addImageFromLocal(product, imageUrl) {
      if (!product.images) {
        product.images = [];
      }
      product.images.push(imageUrl);
    },

    toggleReadyToPublish(index) {
      if (this.products[index]) {
        if (typeof this.products[index].readyToPublish === 'undefined') {
          // Crear un nuevo objeto con readyToPublish y status actualizados
          const updatedProduct = { 
            ...this.products[index], 
            readyToPublish: true,
            status: 'listo'
          };
          
          // Reemplazar el objeto en el array
          this.products.splice(index, 1, updatedProduct);
          console.log('Producto marcado como listo para publicar:', updatedProduct);
        } else {
          // Invertir readyToPublish y actualizar status según corresponda
          const updatedProduct = { 
            ...this.products[index], 
            readyToPublish: !this.products[index].readyToPublish,
            status: !this.products[index].readyToPublish ? 'listo' : 'pendiente'
          };
          this.products.splice(index, 1, updatedProduct);
          console.log('Estado readyToPublish actualizado:', updatedProduct.readyToPublish);
        }
      }
    },

    validateProductForPublish({ product, index, callback }) {
      // Validaciones básicas
      const errors = [];
      
      // Validar título
      if (!product.title || product.title.trim().length < 3) {
        errors.push('El título debe tener al menos 3 caracteres');
      }
      
      // Validar categoría
      if (!product.category) {
        errors.push('Debes seleccionar una categoría');
      }
      
      // Validar precio
      if (!product.price || product.price <= 0) {
        errors.push('El precio debe ser mayor a 0');
      }
      
      // Validar stock
      if (!product.stock || product.stock <= 0) {
        errors.push('El stock debe ser mayor a 0');
      }
      
      // Validar descripción
      if (!product.description || product.description.trim().length < 10) {
        errors.push('La descripción debe tener al menos 10 caracteres');
      }
      
      // Validar imágenes
      if (!product.images || product.images.length === 0) {
        errors.push('Debes agregar al menos una imagen');
      }
      
      // Validar atributos requeridos
      if (product.category && this.requiredAttributes.length > 0) {
        this.requiredAttributes.forEach(attr => {
          if (attr.required && (!product.attributes || !product.attributes[attr.id])) {
            errors.push(`El atributo ${attr.name} es obligatorio`);
          }
        });
      }
      
      // Guardar errores en el producto
      const updatedProduct = { ...product, validationErrors: errors };
      this.products.splice(index, 1, updatedProduct);
      
      // Devolver resultado
      callback(errors.length === 0, errors);
    },

    // Reemplazar la función optimizeImage con una versión que respete CORS
    async optimizeImage(imageUrl) {
      // Si es una imagen data:URL, podemos procesarla directamente
      if (imageUrl.startsWith('data:')) {
        return imageUrl;
      }
      
      // Para imágenes de URLs externas, simplemente devolver la URL original
      // El backend se encargará de procesarlas
      return imageUrl;
    },

    formatAttributes(attributes) {
      if (!attributes) return [];
      
      return Object.entries(attributes).map(([id, value]) => {
        return {
          id: id,
          value_name: value
        };
      }).filter(attr => attr.value_name); // Filtrar atributos sin valor
    },

    formatPictures(images) {
      return images.map(image => ({
        source: typeof image === 'string' ? image : image.url
      }));
    },

    // Función auxiliar para obtener el nombre de la garantía
    getWarrantyName(warrantyId) {
      const warranties = {
        '2230280': 'Garantía del vendedor',
        '2230279': 'Garantía de fábrica',
        '6150835': 'Sin garantía'
      };
      return warranties[warrantyId] || 'Garantía del vendedor';
    },

    handlePublishSuccess() {
      // Eliminar los productos publicados
      this.products = this.products.filter(p => !this.publishedProducts.includes(p));
      // Limpiar array de productos publicados
      this.publishedProducts = [];
      // Cerrar el modal
      this.showSuccessModal = false;
      // Mostrar mensaje de confirmación
      this.$toast.success('Productos eliminados correctamente');
    }
  },

  async created() {
    await Promise.all([
      this.fetchCategories(),
      this.fetchListingTypes(),
      this.fetchUserCurrency(),
      this.loadConfig()
    ]);
    // Agregar listener para cerrar dropdowns al hacer clic
    document.addEventListener('click', this.closeAllDropdowns);
  },

  beforeUnmount() {
    // Limpiar listener
    document.removeEventListener('click', this.closeAllDropdowns);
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

textarea {
  font-family: inherit;
}

textarea:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(0,0,0,0.1);
}

.from-blue-50 {
  --tw-gradient-from: #eff6ff;
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgb(239 246 255 / 0));
}

.to-purple-50 {
  --tw-gradient-to: #faf5ff;
}

/* Estilos para los campos numéricos */
input[type="number"] {
  -moz-appearance: textfield;
}

input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Transiciones suaves */
.space-y-4 > * + * {
  margin-top: 1rem;
}

select, input {
  @apply text-sm transition-all duration-200;
}

select:hover, input:hover {
  @apply border-gray-400;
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
    