import { createStore } from 'vuex';
import user from './modules/user'; 
import assistant from './modules/assistant';
import plans from './modules/plans';
import channel from './modules/channel';
import recommendations from './modules/recommendations';
import questions from './modules/questions';
import mercadolibre from './modules/mercadolibre';

const store = createStore({
  modules: {
    user,
    assistant,
    plans,
    channel,
    recommendations,
    questions,
    mercadolibre
  }
});

export default store;
