<template>
  <div class="max-w-7xl mx-auto p-6 main-container">
    <!-- Header -->
    <div class="mb-8 border-b-2 border-black pb-4">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-black">Preguntas de MercadoLibre</h1>
          <p class="mt-2 text-gray-600">Gestiona las preguntas de tus productos</p>
        </div>
        <BaseButton
          @click="refreshQuestions"
          variant="primary"
          :disabled="loading"
        >
          <i class="bx bx-refresh mr-2"></i>
          Actualizar
        </BaseButton>
      </div>
    </div>

    <!-- Lista de preguntas -->
    <div class="space-y-4">
      <div v-if="loading" class="text-center py-8">
        <div class="animate-spin mx-auto mb-4">
          <i class="bx bx-loader-alt text-4xl text-blue-600"></i>
        </div>
        <p class="text-gray-600">Cargando preguntas...</p>
      </div>

      <div v-else-if="!latestQuestions.length" class="text-center py-12">
        <i class="bx bx-message-square-dots text-6xl text-gray-400 mb-4"></i>
        <p class="text-gray-600">No hay preguntas pendientes</p>
      </div>

      
      <template v-else>
        <div v-for="question in paginatedQuestions" :key="question.id"
             class="bg-white  p-6 shadow-lg">
          <!-- Info del producto -->
          <div class="flex items-start space-x-4">
            <img :src="question?.product?.thumbnail" 
                 :alt="question?.product?.title"
                 class="w-16 h-16 object-cover rounded-lg">
            <div class="flex-1">
              <h3 class="font-medium text-gray-900">{{ question?.product?.title }}</h3>
              <p class="text-sm text-gray-500 mb-2">
                {{ question.user.nickname }} - {{ formatDate(question.date) }}
              </p>
              <div class="bg-gray-50 rounded-lg p-3 mb-2">
                <p class="text-gray-700">{{ question.question }}</p>
              </div>
              <div v-if="question.answer" 
                   class="bg-blue-50 rounded-lg p-3 mb-2">
                <p class="text-blue-700">
                  <span class="font-medium">Respuesta:</span> {{ question.answer }}
                </p>
              </div>
              <span :class="getStatusClass(question.status)" 
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                {{ getStatusText(question.status) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Paginación -->
        <div v-if="totalPages > 1" class="mt-6 flex justify-center items-center gap-2">
          <BaseButton
            @click="prevPage"
            variant="secondary"
            size="sm"
            :disabled="currentPage === 1"
          >
            <i class="bx bx-chevron-left"></i>
          </BaseButton>

          <div class="flex items-center gap-2">
            <button 
              v-for="page in displayedPages" 
              :key="page"
              @click="goToPage(page)"
              :class="[
                'px-3 py-1 rounded-lg text-sm font-medium transition-colors',
                currentPage === page 
                  ? 'bg-black text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              ]"
            >
              {{ page }}
            </button>
          </div>

          <BaseButton
            @click="nextPage"
            variant="secondary"
            size="sm"
            :disabled="currentPage === totalPages"
          >
            <i class="bx bx-chevron-right"></i>
          </BaseButton>

          <span class="text-sm text-gray-500 ml-4">
            {{ startIndex + 1 }}-{{ endIndex }} de {{ totalQuestions }}
          </span>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex'
import BaseButton from '@/components/ui/BaseButton.vue'

export default {
  components: {
    BaseButton
  },

  data() {
    return {
      loading: false,
      currentPage: 1,
      questionsPerPage: 10
    }
  },

  computed: {
    ...mapState('questions', ['latestQuestions']),

    totalQuestions() {
      return this.latestQuestions.length;
    },

    totalPages() {
      return Math.ceil(this.totalQuestions / this.questionsPerPage);
    },

    startIndex() {
      return (this.currentPage - 1) * this.questionsPerPage;
    },

    endIndex() {
      return Math.min(this.startIndex + this.questionsPerPage, this.totalQuestions);
    },

    paginatedQuestions() {
      return this.latestQuestions.slice(this.startIndex, this.endIndex);
    },

    displayedPages() {
      const pages = [];
      const maxPages = 5; // Número máximo de páginas a mostrar

      if (this.totalPages <= maxPages) {
        // Mostrar todas las páginas si son menos que el máximo
        for (let i = 1; i <= this.totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Lógica para páginas con elipsis
        if (this.currentPage <= 3) {
          // Inicio del rango
          for (let i = 1; i <= 4; i++) pages.push(i);
          pages.push(this.totalPages);
        } else if (this.currentPage >= this.totalPages - 2) {
          // Final del rango
          pages.push(1);
          for (let i = this.totalPages - 3; i <= this.totalPages; i++) pages.push(i);
        } else {
          // Medio del rango
          pages.push(1);
          for (let i = this.currentPage - 1; i <= this.currentPage + 1; i++) pages.push(i);
          pages.push(this.totalPages);
        }
      }

      return pages;
    }
  },

  methods: {
    ...mapActions('questions', ['fetchLatestQuestions']),

    formatDate(date) {
      return new Date(date).toLocaleString()
    },

    async refreshQuestions() {
      this.loading = true
      try {
        await this.fetchLatestQuestions()
      } catch (error) {
        console.error('Error fetching questions:', error)
      } finally {
        this.loading = false
      }
    },

    async generateAnswer(question) {
      try {
        await this.answerQuestion(question.id)
      } catch (error) {
        console.error('Error generating answer:', error)
      }
    },

    formatPrice(price) {
      return new Intl.NumberFormat('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(price);
    },

    formatTimeAgo(date) {
      if (!date) return '';
      
      const now = new Date();
      const past = new Date(date);
      const diffTime = Math.abs(now - past);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 1) {
        const hours = Math.ceil(diffTime / (1000 * 60 * 60));
        return `Hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
      } else if (diffDays === 1) {
        return 'Ayer';
      } else if (diffDays < 7) {
        return `Hace ${diffDays} días`;
      } else {
        return past.toLocaleDateString('es-AR', {
          day: 'numeric',
          month: 'short'
        });
      }
    },

    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.scrollToTop();
      }
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
        this.scrollToTop();
      }
    },

    goToPage(page) {
      this.currentPage = page;
      this.scrollToTop();
    },

    scrollToTop() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    },

    getStatusClass(status) {
      const classes = {
        'ANSWERED': 'bg-green-100 text-green-800',
        'UNANSWERED': 'bg-yellow-100 text-yellow-800',
        'PENDING': 'bg-blue-100 text-blue-800'
      };
      return classes[status] || 'bg-gray-100 text-gray-800';
    },
    getStatusText(status) {
      const texts = {
        'ANSWERED': 'Respondida',
        'UNANSWERED': 'Sin Responder',
        'PENDING': 'Pendiente'
      };
      return texts[status] || status;
    },
  },

  async created() {
    await this.refreshQuestions()
  }
}
</script>

<style scoped>
/* Animación suave para el hover */
.bg-white {
  transition: all 0.3s ease;
}

.bg-white:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

/* Responsive */
@media (max-width: 640px) {
  .flex {
    flex-direction: column;
  }
  .space-x-4 > * + * {
    margin-left: 0;
    margin-top: 1rem;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: .5;
  }
}

.main-container {
  width: 100%;
  padding-bottom: 5rem;
}

@media (max-width: 768px) {
  .main-container {
    width: 100%;
    padding-bottom: 6rem;
  }
}
</style> 