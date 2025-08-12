<template>
  <div class="fixed inset-0 z-50 overflow-y-auto" v-if="show">
    <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <div class="fixed inset-0 transition-opacity" @click="$emit('close')">
        <div class="absolute inset-0 bg-gray-500 opacity-75"></div>
      </div>

      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="mt-3 text-center sm:mt-0 sm:text-left w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                Generar imagen con IA
              </h3>
              
              <div class="mb-4">
                <p class="text-sm text-gray-500 mb-2">
                  La IA utilizará la información del producto para generar una imagen. 
                  Puedes agregar detalles adicionales para mejorar el resultado.
                </p>
                
                <textarea
                  v-model="prompt"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="4"
                  placeholder="Describe la imagen que deseas generar..."
                ></textarea>
              </div>

              <div v-if="generatedImage" class="mb-4">
                <img :src="generatedImage.url" alt="Imagen generada" class="w-full rounded-lg">
              </div>

              <div v-if="loading" class="flex justify-center items-center py-4">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            @click="generateImage"
            :disabled="loading || !prompt"
            class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
          >
            {{ loading ? 'Generando...' : 'Generar imagen' }}
          </button>
          <button
            @click="$emit('close')"
            class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useStore } from 'vuex';

export default {
  name: 'GenerateImageModal',
  props: {
    show: Boolean,
    productData: Object
  },
  emits: ['close', 'imageGenerated'],
  
  setup(props, { emit }) {
    const store = useStore();
    const prompt = ref('');
    const loading = ref(false);
    const generatedImage = ref(null);

    const generateImage = async () => {
      try {
        loading.value = true;
        const basePrompt = `Genera una imagen profesional para un producto con las siguientes características:
          - Título: ${props.productData.title}
          - Categoría: ${props.productData.category_name}
          Detalles adicionales: ${prompt.value}`;

        const response = await store.dispatch('mercadolibre/generateImageWithAI', basePrompt);
        generatedImage.value = response.data;
        emit('imageGenerated', response.data);
      } catch (error) {
        console.error('Error al generar imagen:', error);
      } finally {
        loading.value = false;
      }
    };

    return {
      prompt,
      loading,
      generatedImage,
      generateImage
    };
  }
};
</script> 