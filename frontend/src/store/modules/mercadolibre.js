import axios from 'axios';
import config from '../../config';

const state = {
  categories: [],
  attributes: [],
  loading: false,
  error: null,
  publications: [],
  draftPublications: [],
  listingTypes: [],
  currencies: [],
  shippingMethods: [],
  requiredAttributes: [],
  variations: [],
  categoryPrediction: null,
  validationErrors: null,
  userCurrency: {
    id: 'ARS',
    symbol: '$'
  }
};

const mutations = {
  SET_LOADING(state, status) {
    state.loading = status;
  },
  SET_ERROR(state, error) {
    state.error = error;
  },
  SET_CATEGORIES(state, categories) {
    state.categories = categories;
  },
  SET_ATTRIBUTES(state, attributes) {
    state.attributes = attributes;
  },
  ADD_DRAFT(state, publication) {
    state.draftPublications.push(publication);
  },
  UPDATE_DRAFT(state, { index, publication }) {
    state.draftPublications[index] = publication;
  },
  REMOVE_DRAFT(state, index) {
    state.draftPublications.splice(index, 1);
  },
  SET_LISTING_TYPES(state, types) {
    state.listingTypes = types;
  },
  SET_CURRENCIES(state, currencies) {
    state.currencies = currencies;
  },
  SET_SHIPPING_METHODS(state, methods) {
    state.shippingMethods = methods;
  },
  SET_REQUIRED_ATTRIBUTES(state, attributes) {
    state.requiredAttributes = attributes;
  },
  SET_VARIATIONS(state, variations) {
    state.variations = variations;
  },
  SET_CATEGORY_PREDICTION(state, prediction) {
    state.categoryPrediction = prediction;
  },
  SET_VALIDATION_ERRORS(state, errors) {
    state.validationErrors = errors;
  },
  SET_USER_CURRENCY(state, currency) {
    state.userCurrency = currency;
  }
};

const actions = {
  async fetchCategories({ commit }) {
    commit('SET_LOADING', true);
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.get(`${config.apiUrl}/ml/categories`, { headers });
      commit('SET_CATEGORIES', response.data.data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async fetchCategoryAttributes({ commit }, categoryId) {
    commit('SET_LOADING', true);
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.get(`${config.apiUrl}/ml/categories/${categoryId}/attributes`, { headers });
      commit('SET_ATTRIBUTES', response.data.data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async generateDescription({ commit }, product) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.post(`${config.apiUrl}/ml/generate/description`, product, { headers });
      return response.data.description;
    } catch (error) {
      commit('SET_ERROR', error.message);
      throw error;
    }
  },


  async publishProduct({ commit }, product) {
    commit('SET_LOADING', true);
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.post(`${config.apiUrl}/ml/publish`, product, { headers });
      return response.data;
    } catch (error) {
      commit('SET_ERROR', error.message || 'Error al publicar producto');
      throw error;
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async fetchListingTypes({ commit }) {
    commit('SET_LOADING', true);
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.get(`${config.apiUrl}/ml/listing-types`, { headers });
      commit('SET_LISTING_TYPES', response.data.data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async predictCategory({ commit }, title) {
    try { 
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.get(`${config.apiUrl}/ml/predict-category`, {
        params: { title },
        headers
      });
      commit('SET_CATEGORY_PREDICTION', response.data.data);
      return response.data.data;
    } catch (error) {
      commit('SET_ERROR', error.message);
      return null;
    }
  },

  async fetchRequiredAttributes({ commit }, categoryId) {
    commit('SET_LOADING', true);
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.get(`${config.apiUrl}/ml/categories/${categoryId}/required-attributes`, { headers });
      commit('SET_REQUIRED_ATTRIBUTES', response.data.data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async validateProduct({ commit }, product) {
    try {
      const jwt = localStorage.getItem('jwt');  
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.post(`${config.apiUrl}/ml/validate`, product, { headers });
      commit('SET_VALIDATION_ERRORS', null);
      return response.data.data;
    } catch (error) {
      commit('SET_VALIDATION_ERRORS', error.response?.data?.error || error.message);
      throw error;
    }
  },

  async fetchUserCurrency({ commit }) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.get(`${config.apiUrl}/ml/user-currency`, { headers });
      commit('SET_USER_CURRENCY', response.data.data);
    } catch (error) {
      console.error('Error fetching user currency:', error);
      // Fallback a peso argentino
      commit('SET_USER_CURRENCY', { id: 'ARS', symbol: '$' });
    }
  },

  async autoCompleteProductData({ commit }, productData) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      const response = await axios.post(
        `${config.apiUrl}/ml/autocomplete-product`, 
        {
          title: productData.title,
          attributes: productData.attributes || {},
          description: productData.description || '',
          category: productData.category || ''
        }, 
        { headers }
      );

      if (response.data.success) {
        return response.data.completedData;
      } else {
        throw new Error(response.data.message || 'Error al autocompletar datos');
      }
    } catch (error) {
      console.error('Error al autocompletar datos del producto:', error);
      throw error;
    }
  },

  async uploadProductImages({ commit }, images) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      // Enviar imágenes de una en una para evitar payload grande
      const uploadedUrls = [];
      for (const image of images) {
        const formData = new FormData();
        formData.append('image', image);
        
        const response = await axios.post(
          `${config.apiUrl}/ml/upload-image`, 
          formData,
          { 
            headers: {
              ...headers,
              'Content-Type': 'multipart/form-data'
            }
          }
        );
        
        if (response.data.success) {
          uploadedUrls.push(response.data.imageUrl);
        }
      }
      
      return uploadedUrls;
    } catch (error) {
      console.error('Error al subir imágenes:', error);
      throw error;
    }
  },

  async generateImagesWithAI({ commit, dispatch }, { prompt, productInfo, useWhiteBackground }) {
    try {
      commit('SET_LOADING', true);
      const jwt = localStorage.getItem('jwt');
      const headers = { 
        'Authorization': `${jwt}`,
        'Content-Type': 'application/json',
      };

      
      const response = await axios.post(`${config.apiUrl}/ml/generate-ai-images`, {
        prompt,
        productInfo,
        useWhiteBackground
      }, {
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      });
      
      return response.data.data;
    } catch (error) {
      console.error('Error al generar imágenes con IA:', error);
      
      dispatch('notification/addNotification', {
        type: 'error',
        message: 'Error al generar imágenes con IA: ' + (error.response?.data?.error || error.message)
      }, { root: true });
      
      throw error;
    } finally {
      commit('SET_LOADING', false);
    }
  }
};

const getters = {
  isLoading: state => state.loading,
  getError: state => state.error,
  getCategories: state => state.categories,
  getAttributes: state => state.attributes,
  getDrafts: state => state.draftPublications,
  getListingTypes: state => state.listingTypes,
  getRequiredAttributes: state => state.requiredAttributes,
  getCategoryPrediction: state => state.categoryPrediction,
  getValidationErrors: state => state.validationErrors,
  getUserCurrency: state => state.userCurrency
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}; 