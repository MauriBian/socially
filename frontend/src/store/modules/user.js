import axios from 'axios';
import config from '../../config';
import supabaseSingleton from '../supabase/supabase';
const supabase = supabaseSingleton();

const state = {
  user: null
};

const mutations = {
  setUser(state, user) {
    state.user = user;
  },
  clearUser(state) {
    localStorage.removeItem('jwt')
    localStorage.removeItem('expires_at')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    state.user = null;
  }
};

const actions = {
  async login({ commit }, user) {
    try {
      const { data } = await axios.post(`${config.apiUrl}/accounts/login`, user);
      localStorage.setItem('jwt', data.session.access_token)
      localStorage.setItem('expires_at', data.session.expires_at)
      localStorage.setItem('refresh_token', data.session.refresh_token)
      localStorage.setItem('user', JSON.stringify(data))

      commit('setUser', data);
      return data
    } catch (error) {
      return {
        loginError: true
      };
    }

  },
  async register({ commit }, user) {
    try {
      const { data } = await axios.post(`${config.apiUrl}/accounts`, user);
      localStorage.setItem('jwt', data.session.access_token)
      localStorage.setItem('expires_at', data.session.expires_at)
      localStorage.setItem('refresh_token', data.session.refresh_token)
      localStorage.setItem('user', JSON.stringify(data))
      commit('setUser', data);
      return data
    } catch (error) {
      return {
        registerError: true
      };
    }
  },
  logout({ commit }) {
    commit('clearUser');
  },

  async socialLogin({ commit }, user) {
    try {

      await supabase.auth.signInWithOAuth({
        provider: 'google',
      })

      return 'Ok'
    } catch (error) {
      console.log(error)
      return {
        loginError: true
      };
    }
  },

  async forgotPassword({ commit }, user) {
    try {
      const { data } = await axios.post(`${config.apiUrl}/accounts/forgot-password`, user);
      return data
    } catch (error) {
      return {
        forgotPasswordError: true
      };
    }
  },

  async resetPassword({ commit }, user) {
    try {
      const { data } = await axios.post(`${config.apiUrl}/accounts/reset-password`, user);
      return data
    } catch (error) {
      return {
        resetPasswordError: true
      };
    }
  },

  async fetchUserData({ commit }) {
    try {
      const { email } = JSON.parse(localStorage.getItem('user'))
      const { data } = await axios.get(`${config.apiUrl}/accounts/me?email=${email}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('jwt')}`
        }
      });
      commit('setUser', data);
      return data;
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  },
};

const getters = {
  isAuthenticated(state) {
    return !!state.user;
  },
  getUser(state) {
    if (state.user) {
      return state.user;
    } else {
      const user = localStorage.getItem('user');
      return JSON.parse(user);
    }
  }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
