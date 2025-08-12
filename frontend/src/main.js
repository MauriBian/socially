import './assets/main.css'
import './index.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import 'boxicons/css/boxicons.min.css'
// Elegir solo UN sistema de notificaciones
// Opción 1: Usar solo vue-toastification
import Toast from "vue-toastification";
import "vue-toastification/dist/index.css";

// Opción 2: Usar solo nuestro plugin personalizado
// import ToastPlugin from './plugins/toast'

const app = createApp(App)

app.use(router)
app.use(store)

// Usar solo UN sistema:
// Opción 1: vue-toastification
const options = {
  position: "top-right",
  timeout: 3000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: "button",
  icon: true,
  rtl: false
};
app.use(Toast, options);

// Opción 2: plugin personalizado
// app.use(ToastPlugin)

app.mount('#app')
