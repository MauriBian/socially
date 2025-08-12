import axios from 'axios';
import config from '../../config';

const state = {
  plans: [],
};

const mutations = {
  setPlans(state, plans) {
    state.plans = plans;
  },
  setPlan(state, plan) {
    state.plan = plan;
  },
};

const actions = {
  async getAllPlans({ commit }) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 'Authorization': `${jwt}` };
      const { data } = await axios.get(`${config.apiUrl}/plans`, {
        headers
      });
      commit('setPlans', data);
    } catch (error) {
      return {
        getAllPlansError: true
      };
    }
  },
  async getPlan({ commit }, planId) {
    try {
      const jwt = localStorage.getItem('jwt');
      const headers = { 'Authorization': `${jwt}` };
      const { data } = await axios.get(`${config.apiUrl}/plans/${planId}`, {
        headers
      });
      commit('setPlan', data);
      return data;
    } catch (error) {
      return {
        getAllPlansError: true
      };
    }
  },
};

const getters = {
  getAllPlans(state) {
    return state.plans;
  },
  getPlan(state) {
    return state.plan;
  }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};