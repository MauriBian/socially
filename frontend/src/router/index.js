import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ForgotPassword from '../views/ForgotPassword.vue'
import ResetPassword from '../views/ResetPassword.vue'
import MainLayout from "../views/MainLayout.vue";
import AuthLayout from "../views/AuthLayout.vue";
import Login from '../views/Login.vue'
import Plans from '../views/Plans.vue'
import Account from '../views/Account.vue'
import Assistant from '@/views/Assistant.vue';
import Personality from '@/views/assistant/Personality.vue';
import EditPersonality from '@/views/assistant/EditPersonality.vue';
import Social from '@/views/Social.vue';
import MercadoLibre from '@/views/MercadoLibre.vue';
import Configuration from '@/views/assistant/Configuration.vue';
import axios from 'axios';
import config from '../config';
import Responses from '@/views/assistant/Responses.vue';
import Web from '@/views/assistant/Web.vue';
import SubscribeSuccess from '@/views/plans/SubscribeSuccess.vue';
import SubscribeError from '@/views/plans/SubscribeError.vue';
import Support from '@/views/Support.vue';
import Enterprise from '@/views/Enterprise.vue';
import Training from '@/views/Training.vue';
import RedirectPage from '@/views/RedirectPage.vue';
import Repository from '@/views/Training/Repository.vue';
import MercadoResponses from '@/views/mercadolibre/Responses.vue';
import Publish from '@/views/mercadolibre/Publish.vue';
import Edit from '@/views/mercadolibre/Edit.vue';
import Metrics from '@/views/mercadolibre/Metrics.vue';
import HomeLayout from '@/views/HomeLayout.vue';
import AssistantLayout from '@/views/assistant/AssistantLayout.vue';
import ConfigurationLayout from '@/views/assistant/ConfigurationLayout.vue';
import ResponsesLayout from '@/views/assistant/ResponsesLayout.vue';
import PlansLayout from '@/views/plans/PlansLayout.vue';
import TrainingLayout from '@/views/Training/TrainingLayout.vue';
import MercadoLibreLayout from '@/views/mercadolibre/MercadoLibreLayout.vue';
import TermsOfService from '../views/TermsOfService.vue';
import MercadoLibreConfig from '@/views/mercadolibre/Config.vue'
import Connect from '@/views/mercadolibre/Connect.vue';
import Questions from '@/views/mercadolibre/Questions.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: MainLayout, // Use the main layout with the sidebar
      children: [
        { path: "", component: HomeLayout, name: 'Home', children: [
          { path: "", component: HomeView, name: 'Inicio', meta: { breadcrumb: 'Inicio' } },
          { path: "/assistant", component: AssistantLayout, name: 'Asistente', children: [
            { path: "/assistant", component: Assistant, name: 'Asistente Component', meta: { breadcrumb: 'Asistente' } },
            { path: "/assistant/personality", component: Personality, name: 'Crear asistente', meta: { breadcrumb: 'Crear asistente' } },
            { path: "/assistant/edit/:id", component: EditPersonality, name: 'Editar asistente', meta: { breadcrumb: 'Editar asistente' } },
            { path: "/assistant/config/:id", component: ConfigurationLayout, name: 'Configuración', children: [
               { path: "/assistant/config/:id", component: Configuration, name: 'Configuración Component', meta: { breadcrumb: 'Configuración' } },
              { path: "/assistant/config/responses/:id", component: ResponsesLayout, name: 'Respuestas', children: [
                { path: "/assistant/config/responses/:id", component: Responses, name: 'Respuestas Component', meta: { breadcrumb: 'Respuestas' } },
                { path: "/assistant/config/responses/web/:id", component: Web, name: 'Respuestas Web', meta: { breadcrumb: 'Respuestas Web' } },
              ] },
            ] },
          ]},
          { path: "/plans", component: PlansLayout, name: 'Planes', children: [
            { path: "/plans", component: Plans, name: 'Planes Component', meta: { breadcrumb: 'Planes' } },
            { path: "/plans/subscribe/error/:plan", component: SubscribeError, name: 'Error de suscripción', meta: { breadcrumb: 'Error de suscripción' } },
            { path: "/plans/subscribe/success/:plan", component: SubscribeSuccess, name: 'Suscripción exitosa', meta: { breadcrumb: 'Suscripción exitosa' } },
            { path: "/plans/subscribe/error/:plan", component: SubscribeError, name: 'Error de suscripción' , meta: { breadcrumb: 'Error de suscripción' } },
          ] },
          { path: "/account", component: Account, name: 'Cuenta', meta: { breadcrumb: 'Cuenta' } },
          { path: "/terms", component: TermsOfService, name: 'Términos de Servicio', meta: { breadcrumb: 'Términos de Servicio' } },
          { path: "/training", component: TrainingLayout, name: 'Entrenamiento', children: [
            { path: "/training", component: Training, name: 'Entrenamiento Component', meta: { breadcrumb: 'Entrenamiento' } },
            { path: "/training/repository/:id", component: Repository, name: 'Repositorio', meta: { breadcrumb: 'Repositorio' } },
          ] },
          { path: "/social", component: Social, name: 'Redes Sociales', meta: { breadcrumb: 'Redes Sociales' } },
          { path: '/mercadolibre', component: MercadoLibreLayout, name: 'Mercado Libre', children: [
            { path: '/mercadolibre', component: MercadoLibre, name: 'Mercado Libre Component', meta: { breadcrumb: 'Mercado Libre' } },
            { path: '/mercadolibre/responses', component: MercadoResponses, name: 'Respuestas de Mercado Libre', meta: { breadcrumb: 'Respuestas de Mercado Libre' } },
            { path: '/mercadolibre/publish', component: Publish, name: 'Publicar en Mercado Libre', meta: { breadcrumb: 'Publicar' } },
            { path: '/mercadolibre/edit', component: Edit, name: 'Editar en Mercado Libre', meta: { breadcrumb: 'Editar' } },
            { path: '/mercadolibre/metrics', component: Metrics, name: 'Métricas de Mercado Libre', meta: { breadcrumb: 'Métricas' } },
            { path: '/mercadolibre/config', component: MercadoLibreConfig, name: 'Configuración de Mercado Libre', meta: { breadcrumb: 'Configuración' } },
            { path: '/mercadolibre/connect', component: Connect, name: 'Conectar Mercado Libre', meta: { breadcrumb: 'Conectar' } },
            { path: 'questions', component: Questions, name: 'Preguntas', meta: {
              title: 'Preguntas - MercadoLibre',
              requiresAuth: true
            } }
          ] },
          { path: '/contact', component: Support, name: 'Soporte', meta: { breadcrumb: 'Soporte' } },
          { path: '/enterprise', component: Enterprise, name: 'Enterprise', meta: { breadcrumb: 'Enterprise' } },
        ] },      
      ],
      meta: { requiresAuth: true },
    },
    {
      path: "/login",
      name: 'auth',
      component: AuthLayout,
      children: [
        { path: "", component: Login, name: 'login' },
        {
          path: '/forgot-password',
          name: 'forgot-password',
          component: ForgotPassword
        },
        {
          path: '/reset-password',
          name: 'reset-password',
          component: ResetPassword
        },
      ],
      meta: { requiresAuth: false }, 
    },
    {
      path: '/redirect',
      name: 'redirect',
      component: RedirectPage
    },
    {
      path: "/register",
      name: 'signup',
      component: AuthLayout,
      children: [
        { path: "", component: Login, name: 'register' },
      ],
    },
    {
      path: '/mercadolibre/token-test',
      name: 'MercadoLibreTokenTest',
      component: () => import('@/views/mercadolibre/TokenTest.vue'),
      meta: {
        requiresAuth: true
      }
    },
    {
      path: "/plans-preview",
      name: 'plans-preview',
      component: () => import('../views/PlansWIthoutLogin.vue'),
      meta: { requiresAuth: false }
    },
  ]
})

// Guardia de navegación
router.beforeEach(async (to, from, next) => {
  let isAuthenticated = localStorage.getItem('jwt')

  // Permitir acceso a rutas públicas sin autenticación
  if (!to.meta.requiresAuth) {
    return next()
  }

  const fragment = window.location.hash.substring(1); // Quita el '#'
  const params = new URLSearchParams(fragment);

  if (params.get('access_token')) {
    const { data } = await axios.get(`${config.apiUrl}/accounts/google-callback?access_token=${params.get('access_token')}&refresh_token=${params.get('refresh_token')}&expires_in=${params.get('expires_in')}&token_type=${params.get('token_type')}`)
    localStorage.setItem('jwt', params.get('access_token'))
    localStorage.setItem('refresh_token', params.get('refresh_token'))
    localStorage.setItem('user', JSON.stringify(data.user))
  }

  isAuthenticated = localStorage.getItem('jwt')

  if (to.meta.requiresAuth && !isAuthenticated) {
    // Si la ruta requiere autenticación y no está autenticado, redirigir al login
    next({ name: 'login' })
  } else {
    try {
      if (localStorage.getItem('jwt')) {
        const { data } = await axios.post(`${config.apiUrl}/accounts/refresh-token`, {
          token: localStorage.getItem('jwt'),
          refreshToken: localStorage.getItem('refresh_token')
        })
        localStorage.setItem('jwt', data.session.access_token)
        localStorage.setItem('expires_at', data.session.expires_at)
        localStorage.setItem('refresh_token', data.session.refresh_token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }


    } catch (error) {
    }
    next() // Dejar pasar
  }
})

export default router
