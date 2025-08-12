import { createApp, h } from 'vue'
import Toast from '@/components/ui/Toast.vue'

const ToastPlugin = {
  install(app) {
    // Crear una instancia del componente Toast
    const toastApp = createApp({
      render() {
        return h(Toast, { ref: 'toast' })
      }
    })
    
    // Montar la instancia en el DOM
    const toastContainer = document.createElement('div')
    document.body.appendChild(toastContainer)
    const toastInstance = toastApp.mount(toastContainer)
    
    // Agregar funciones al prototype de Vue
    app.config.globalProperties.$toast = {
      success: (message, timeout) => toastInstance.$refs.toast.success(message, timeout),
      error: (message, timeout) => toastInstance.$refs.toast.error(message, timeout),
      warning: (message, timeout) => toastInstance.$refs.toast.warning(message, timeout),
      info: (message, timeout) => toastInstance.$refs.toast.info(message, timeout)
    }
    
    // Proporcionar el toast como una inyección para el uso con la API de composición
    app.provide('toast', app.config.globalProperties.$toast)
  }
}

export default ToastPlugin 