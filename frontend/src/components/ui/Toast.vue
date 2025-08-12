<template>
  <div class="toast-container">
    <transition-group name="toast">
      <div 
        v-for="toast in toasts" 
        :key="toast.id"
        class="toast"
        :class="[toast.type]"
      >
        <div class="toast-content">
          <div class="toast-icon">
            <i :class="getIcon(toast.type)"></i>
          </div>
          <div class="toast-message">{{ toast.message }}</div>
        </div>
        <button class="toast-close" @click="removeToast(toast.id)">
          <i class="bx bx-x"></i>
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script>
export default {
  name: 'Toast',
  data() {
    return {
      toasts: [],
      nextId: 0
    };
  },
  methods: {
    getIcon(type) {
      const icons = {
        success: 'bx bx-check-circle',
        error: 'bx bx-error-circle',
        warning: 'bx bx-error',
        info: 'bx bx-info-circle'
      };
      return icons[type] || icons.info;
    },
    addToast(message, type = 'info', timeout = 3000) {
      const id = this.nextId++;
      this.toasts.push({ id, message, type });
      
      if (timeout > 0) {
        setTimeout(() => {
          this.removeToast(id);
        }, timeout);
      }
      
      return id;
    },
    removeToast(id) {
      const index = this.toasts.findIndex(t => t.id === id);
      if (index !== -1) {
        this.toasts.splice(index, 1);
      }
    },
    success(message, timeout = 3000) {
      return this.addToast(message, 'success', timeout);
    },
    error(message, timeout = 5000) {
      return this.addToast(message, 'error', timeout);
    },
    warning(message, timeout = 4000) {
      return this.addToast(message, 'warning', timeout);
    },
    info(message, timeout = 3000) {
      return this.addToast(message, 'info', timeout);
    }
  }
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 350px;
}

.toast {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  background-color: white;
  overflow: hidden;
  transition: all 0.3s ease;
  animation: slide-in 0.3s;
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toast-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.toast-message {
  font-size: 14px;
  color: #333;
}

.toast-close {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #666;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin-left: 8px;
}

.toast.success {
  background-color: #ecfdf5;
  border-left: 4px solid #10b981;
}

.toast.success .toast-icon {
  color: #10b981;
}

.toast.error {
  background-color: #fef2f2;
  border-left: 4px solid #ef4444;
}

.toast.error .toast-icon {
  color: #ef4444;
}

.toast.warning {
  background-color: #fffbeb;
  border-left: 4px solid #f59e0b;
}

.toast.warning .toast-icon {
  color: #f59e0b;
}

.toast.info {
  background-color: #eff6ff;
  border-left: 4px solid #3b82f6;
}

.toast.info .toast-icon {
  color: #3b82f6;
}

/* Animaciones */
.toast-enter-active, .toast-leave-active {
  transition: all 0.3s;
}

.toast-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.toast-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

@keyframes slide-in {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style> 