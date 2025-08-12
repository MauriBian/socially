<template>
  <div class="space-y-4">
    <div v-if="questions.length > 0">
      <div v-for="(qa, index) in questions" :key="index" class="p-4">
        <p class="font-medium">{{ qa.question }}</p>
        <p class="text-gray-600 ml-4 mt-1">
          → 
          <span v-if="index === 0 && isLoading" class="typing-container">
            <span v-if="!currentAnswer" class="loading-dots">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </span>
            <span v-else v-html="formattedCurrentAnswer" class="fade-in"></span>
          </span>
          <span v-else>{{ qa.answer }}</span>
        </p>
      </div>
    </div>
    <div v-else class="text-center text-gray-500 py-8">
      <p>Aún no hay preguntas. ¡Sé el primero en preguntar!</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'QuestionList',
  props: {
    questions: {
      type: Array,
      default: () => []
    },
    isLoading: {
      type: Boolean,
      default: false
    },
    currentAnswer: {
      type: String,
      default: ''
    }
  },
  computed: {
    formattedCurrentAnswer() {
      if (!this.currentAnswer) return '';
      return this.currentAnswer
        .replace(/\n/g, '<br>')
        .split('')
        .map((char, i) => {
          // Agregar clases especiales para espacios y puntuación
          const isSpace = char === ' ';
          const isPunctuation = /[.,!?]/.test(char);
          const delay = i * 30; // Aumentar delay para que sea más notorio
          
          return `<span 
            style="animation-delay: ${delay}ms"
            class="${isSpace ? 'space' : ''} ${isPunctuation ? 'punctuation' : ''}"
          >${char}</span>`;
        })
        .join('');
    }
  }
};
</script>

<style scoped>
.typing-container {
  display: inline-block;
  min-height: 1.2em;
}

.loading-dots {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
}

.dot {
  width: 6px;
  height: 6px;
  background-color: #3B82F6;
  border-radius: 50%;
  display: inline-block;
  animation: pulse 1.4s infinite ease-in-out;
}

.dot:nth-child(2) {
  animation-delay: 0.2s;
}

.dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.2);
    opacity: 1;
  }
}

/* Mejorar la transición cuando llega la respuesta */
.fade-in {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateY(10px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Efecto de texto apareciendo gradualmente */
.fade-in span {
  opacity: 0;
  animation: fadeInChar 0.02s forwards;
  display: inline-block;
  transform-origin: bottom;
}

@keyframes fadeInChar {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style> 