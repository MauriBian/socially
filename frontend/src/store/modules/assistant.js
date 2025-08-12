import axios from 'axios';
import config from '../../config';
const state = {
  assistants: [],
  selectedAssistant: null,
  knowledgeBases: [],
  knowledgeStores: [],
  loading: false,
  error: null
};

const mutations = {
  setAssistants(state, assistants) {
    state.assistants = assistants;
  },
  setSelectedAssistant(state, assistant) {
    state.selectedAssistant = assistant;
  },
  clearSelectedAssistant(state) {
    state.selectedAssistant = null;
  },
  setKnowledgeBases(state, knowledgeBases) {
    state.knowledgeBases = knowledgeBases;
  },
  setKnowledgeStores(state, knowledgeStores) {
    state.knowledgeStores = knowledgeStores;
  },
  setLoading(state, loading) {
    state.loading = loading;
  },
  setError(state, error) {
    state.error = error;
  }
};

const actions = {

  async getAllAssistants({ commit }) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.get(`${config.apiUrl}/assistant/assistants`, {
        headers
      });

      commit('setAssistants', response.data);

      return response.data
    } catch (error) {
      console.log(error)
    }
  },

  async createAssistant({ commit }, payload) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    try {
      const response = await axios.post(`${config.apiUrl}/assistant/create`, payload, {
        headers
      });

      commit('setSelectedAssistant', response.data);

      return response.data
    } catch (error) {
      console.log(error)
      throw new Error(error.response.data.message);
    }
  },

  async editAssistant({ commit }, payload) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    try {
      const response = await axios.post(`${config.apiUrl}/assistant/edit`, payload, {
        headers
      });

      commit('setSelectedAssistant', response.data);

      return response.data
    } catch (error) {
      console.log(error)
    }
  },
  
  async deleteAssistant({ commit }, assistant) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.post(`${config.apiUrl}/assistant/delete`, assistant, {
        headers
      });

      commit('setSelectedAssistant', null);

      return response.data
    } catch (error) {
      console.log(error)
    }
  },

  async getKnowledgeBaseFiles({ commit }, id) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    try {
      const response = await axios.get(`${config.apiUrl}/assistant/knowledge-base/${id}/files`, {
        headers
      });

      return response.data
    } catch (error) {
      console.log(error)
    }
  },

  async deleteFile({ commit }, { knowledgeId, fileId }) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    try {
      const response = await axios.delete(`${config.apiUrl}/assistant/knowledge-base/${knowledgeId}/files/${fileId}`, {
        headers
      });

      return response.data
    } catch (error) {
      console.log(error)
    }
  },

  async editFileName({ commit }, { knowledgeId, fileId, name }) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    try {
      const response = await axios.post(`${config.apiUrl}/assistant/knowledge-base/${knowledgeId}/files/${fileId}`, {
        name
      }, {
        headers
      });

      return response.data
    } catch (error) {
      console.log(error)
    }
  },
  
  async createKnowledgeBase({ commit }, newFile) {
    const { name, files, urls } = newFile; // extrae el archivo real de newFile
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Content-Type': 'multipart/form-data', 'Authorization': `${jwt}` };

    if (files) {

      try {

        const formData = new FormData();
        files.forEach((file) => {
          formData.append('files', file); // `files` es un array de objetos File
        });
        
        formData.append('urls', urls);
        formData.append('name', name);

        const response = await axios.post(`${config.apiUrl}/assistant/create-knowledge-base`, formData, {
          headers
        });

        return response.data
      } catch (error) {
        throw new Error(error.response.data.message);
      }
    }
  },

  async uploadFilesToKnowledgeBase({ commit }, newFile) {
    const { name, files, urls, knowledgeId } = newFile; // extrae el archivo real de newFile
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Content-Type': 'multipart/form-data', 'Authorization': `${jwt}` };

    if (files) {

      try {

        const formData = new FormData();
        files.forEach((file) => {
          formData.append('files', file); // `files` es un array de objetos File
        });
        
        formData.append('urls', urls);
        formData.append('name', name);

        const response = await axios.post(`${config.apiUrl}/assistant/upload-files/${knowledgeId}`, formData, {
          headers
        });

        return response.data
      } catch (error) {
        console.log(error)
      }
    }
  },

  async getKnowledgeBases({ commit }) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Content-Type': 'multipart/form-data', 'Authorization': `${jwt}` };

    try {
      const response = await axios.get(`${config.apiUrl}/assistant/knowledge-base`, {
        headers
      });

      commit('setKnowledgeBases', response.data);
      commit('setKnowledgeStores', response.data.vectorStore);

      return response.data
    } catch (error) {
      console.log(error)
    }
  },

  async deleteKnowledgeBase({ commit }, id) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    try {
      const response = await axios.delete(`${config.apiUrl}/assistant/knowledge-base/${id}`, {
        headers
      });

      return response.data
    } catch (error) {
      console.log(error)
    }
  },

  async editKnowledgeBaseName({ commit }, payload) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };
    try {
      const response = await axios.post(`${config.apiUrl}/assistant/knowledge-base/name`, payload, {
        headers
      });

      return response.data
    } catch (error) {
      console.log(error)
    }
  },

  async sendMercadoLibreAnswer({ commit }, payload) {
    commit('setLoading', true);
    commit('setError', null);
    
    const jwt = localStorage.getItem('jwt');
    const headers = { 
      'Authorization': `${jwt}`,
      'Content-Type': 'application/json',
    };

    try {
      const response = await fetch(`${config.apiUrl}/assistant/${payload.assistantId}/mercadolibre/answer`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }

      const reader = response.body.getReader();
      let answer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        // Decodificar el chunk
        const chunk = new TextDecoder().decode(value);
        
        // Procesar cada línea del chunk
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6); // Remover 'data: '
            try {
              const parsedData = JSON.parse(data);
              if (parsedData.content) {
                answer += parsedData.content;
                commit('UPDATE_CURRENT_ANSWER', answer);
              }
              if (parsedData.error) {
                throw new Error(parsedData.error);
              }
            } catch (e) {
              // Si no es JSON válido, ignorar
              continue;
            }
          }
        }
      }

      return {
        success: true,
        data: {
          question: payload.question,
          answer,
          timestamp: new Date()
        }
      };
    } catch (error) {
      const errorMessage = error.message || 'Error al generar la respuesta para MercadoLibre';
      commit('setError', errorMessage);
      throw error;
    } finally {
      commit('setLoading', false);
    }
  },

  async getSimulatedQuestions({ commit }, { assistantId, conversationId }) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.get(
        `${config.apiUrl}/assistant/${assistantId}/mercadolibre/simulated-questions?conversationId=${conversationId}`,
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error('Error loading simulated questions:', error);
      throw error;
    }
  },

  async getSampleProduct({ commit }, assistantId) {
    const jwt = localStorage.getItem('jwt');
    const headers = { 'Authorization': `${jwt}` };

    try {
      const response = await axios.get(`${config.apiUrl}/assistant/${assistantId}/mercadolibre/sample-product`, {
        headers
      });
      return response.data;
    } catch (error) {
      console.error('Error getting sample product:', error);
      throw error;
    }
  },

}

const getters = {
  getAssistants(state) {
    return state.assistants;
  },
  getSelectedAssistant(state) {
    return state.selectedAssistant;
  },
  getKnowledgeBases(state) {
    return state.knowledgeBases;
  }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
