import api from '@/api';

export default {
  namespaced: true,
  
  state: {
    generatedImages: [],
    loading: false,
    error: null
  },

  mutations: {
    SET_GENERATED_IMAGES(state, images) {
      state.generatedImages = images;
    },
    SET_LOADING(state, loading) {
      state.loading = loading;
    },
    SET_ERROR(state, error) {
      state.error = error;
    }
  },

  actions: {
    async generateImageWithAI({ commit }, prompt) {
      commit('SET_LOADING', true);
      commit('SET_ERROR', null);
      
      try {
        const response = await api.post('/mercadolibre/generate-image-ai', { prompt });
        commit('SET_GENERATED_IMAGES', response.data.data);
        return response.data.data;
      } catch (error) {
        commit('SET_ERROR', error.message);
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    }
  }
}; 