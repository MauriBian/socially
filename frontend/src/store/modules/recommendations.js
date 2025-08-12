import axios from 'axios';
import config from '../../config';

export default {
  namespaced: true,
  
  state: {
    ecommerceTips: [],
    mlSessions: [],
    loading: false,
    error: null
  },

  mutations: {
    SET_TIPS(state, tips) {
      state.ecommerceTips = tips;
    },
    SET_ML_SESSIONS(state, sessions) {
      state.mlSessions = sessions;
    },
    SET_LOADING(state, status) {
      state.loading = status;
    },
    SET_ERROR(state, error) {
      state.error = error;
    }
  },

  actions: {
    async fetchEcommerceTips({ commit }) {
      commit('SET_LOADING', true);
      try {
        const jwt = localStorage.getItem('jwt');
        const response = await axios.get(`${config.apiUrl}/recommendations/ecommerce-tips`, {
          headers: { 'Authorization': jwt }
        });
        commit('SET_TIPS', response.data.data);
      } catch (error) {
        commit('SET_ERROR', error.message);
      } finally {
        commit('SET_LOADING', false);
      }
    },
    async fetchMercadoLibreSessions({ commit }) {
      commit('SET_LOADING', true);
      try {
        const jwt = localStorage.getItem('jwt');
        const response = await axios.get(`${config.apiUrl}/recommendations/mercadolibre-sessions`, {
          headers: { 'Authorization': jwt }
        });
        commit('SET_ML_SESSIONS', response.data.data);
      } catch (error) {
        commit('SET_ERROR', error.message);
      } finally {
        commit('SET_LOADING', false);
      }
    }
  },

  getters: {
    getTips: state => state.ecommerceTips,
    getMlSessions: state => state.mlSessions,
    isLoading: state => state.loading,
    getError: state => state.error
  }
}; 