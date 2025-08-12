import axios from 'axios';
import config from '../../config';

const state = {
  latestQuestions: [],
  loading: false,
  error: null
};

const mutations = {
  SET_LATEST_QUESTIONS(state, questions) {
    state.latestQuestions = questions;
  },
  SET_LOADING(state, loading) {
    state.loading = loading;
  },
  SET_ERROR(state, error) {
    state.error = error;
  }
};

const actions = {
  async fetchLatestQuestions({ commit }) {
    commit('SET_LOADING', true);
    try {
      const jwt = localStorage.getItem('jwt');
      const response = await axios.get(`${config.apiUrl}/questions/latest`, {
        headers: { 'Authorization': jwt }
      });
      commit('SET_LATEST_QUESTIONS', response.data.data);
    } catch (error) {
      console.error('Error fetching questions:', error);
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  }
};

const getters = {
  getLatestQuestions: state => state.latestQuestions,
  isLoading: state => state.loading,
  getError: state => state.error
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}; 