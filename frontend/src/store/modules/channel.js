import axios from 'axios';
import config from '../../config';

const state = {
  mercadolibreConfig: null,
  mercadoLibreChannel: null,
  loading: false,
  error: null
};

const mutations = {
  setMercadoLibreConfig(state, config) {
    state.mercadolibreConfig = config;
  },
  setLoading(state, status) {
    state.loading = status;
  },
  setError(state, error) {
    state.error = error;
  },
  SET_ML_CHANNEL(state, channel) {
    state.mercadoLibreChannel = channel;
  }
};

const actions = {
  async getMercadoLibreConfig({ commit }) {
    commit('setLoading', true);
    commit('setError', null);
    
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.get(`${config.apiUrl}/channel/mercadolibre/config`, {
        headers
      });

      if (response.data.success) {
        commit('setMercadoLibreConfig', response.data.data);
      }
      
      return response.data.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al obtener la configuración';
      commit('setError', errorMessage);
      throw error;
    } finally {
      commit('setLoading', false);
    }
  },

  async updateMercadoLibreConfig({ commit }, configData) {
    commit('setLoading', true);
    commit('setError', null);
    
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.put(`${config.apiUrl}/channel/mercadolibre/config`, configData, {
        headers
      });

      if (response.data.success) {
        commit('setMercadoLibreConfig', response.data.data);
      }
      
      return response.data.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al actualizar la configuración';
      commit('setError', errorMessage);
      throw error;
    } finally {
      commit('setLoading', false);
    }
  },

  async setMercadoLibreAssistant({ commit }, assistantId) {
    commit('setLoading', true);
    commit('setError', null);
    
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.post(`${config.apiUrl}/channel/mercadolibre/assistant`, {
        assistantId
      }, {
        headers
      });

      if (response.data.success) {
        commit('setMercadoLibreConfig', {
          ...state.mercadolibreConfig,
          selectedBot: assistantId
        });
      }
      
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al configurar el asistente';
      commit('setError', errorMessage);
      throw error;
    } finally {
      commit('setLoading', false);
    }
  },

  async toggleMercadoLibreChannel({ commit }, isActive) {
    commit('setLoading', true);
    commit('setError', null);
    
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.post(`${config.apiUrl}/channel/mercadolibre/toggle`, {
        isActive
      }, {
        headers
      });

      if (response.data.success) {
        commit('setMercadoLibreConfig', response.data.data);
        return response.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al actualizar el estado del canal';
      commit('setError', errorMessage);
      throw error;
    } finally {
      commit('setLoading', false);
    }
  },

  async sendAnswerToML({ commit }, { question, assistantId }) {
    commit('setLoading', true);
    commit('setError', null);
    
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.post(`${config.apiUrl}/channel/mercadolibre/answer`, {
        question,
        assistantId
      }, {
        headers
      });

      if (response.data.success) {
        return response.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al generar la respuesta';
      commit('setError', errorMessage);
      throw error;
    } finally {
      commit('setLoading', false);
    }
  },

  async saveMercadoLibreCode({ commit }, code) {
    commit('setLoading', true);
    commit('setError', null);

    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    
    try {
      const response = await axios.get(`${config.apiUrl}/channel/mercadolibre/callback`, {
        params: { code },
        headers
      });

      if (response.data.success) {
        commit('SET_ML_CHANNEL', response.data.data);
      }

      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error al guardar el código de MercadoLibre';
      commit('setError', errorMessage);
      throw error;
    } finally {
      commit('setLoading', false);
    }
  },

  async getMercadoLibreToken({ commit }) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 'Authorization': `${jwt}` };
      const response = await axios.get(`${config.apiUrl}/channel/mercadolibre/token`, { headers });
      return response.data;
    } catch (error) {
      console.error('Error al obtener token:', error);
      throw error;
    }
  },

  async exchangeMercadoLibreCode({ commit }, status) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 'Authorization': `${jwt}` };
      const response = await axios.post(`${config.apiUrl}/channel/mercadolibre/token`, {}, { headers });
      return response.data;
    } catch (error) {
      console.error('Error al intercambiar código:', error);
      throw error;
    }
  }
};

const getters = {
  getMercadoLibreConfig: (state) => state.mercadolibreConfig,
  getMercadoLibreChannel: state => state.mercadoLibreChannel,
  isLoading: (state) => state.loading,
  getError: (state) => state.error
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}; 