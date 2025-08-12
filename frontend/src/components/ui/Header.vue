<template>
  <header class="header flex items-center justify-between px-4 py-2 shadow-md bg-white">
    <!-- Logo o título -->
    <div class="ml-6 text-lg font-bold text-gray-700">{{ $route.name.replace(/component/gi, "") }}</div>

    <!-- Botón del usuario con submenú -->
    <div class="relative">
      
      <!-- Botón de usuario -->
      <button 
        class="mr-6 flex items-center justify-center w-10 h-10 bg-gray-200 rounded-full hover:bg-gray-300 focus:outline-none"
        @click="toggleMenu"
      >
        <i class="bx bxs-user text-xl text-gray-600"></i>
      </button>

      <!-- Submenú -->
      <div 
        v-if="menuVisible" 
        class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-black z-50"
      >
        <ul class="text-gray-700">
          <!-- Opción Cuenta -->
          <li class="group">
            <button 
              class="flex items-center w-full text-left px-4 py-2 hover:bg-gray-100"
              @click="goToAccount"
            >
              <i class="bx bxs-user-detail text-lg text-gray-600 group-hover:text-black mr-2"></i>
              Cuenta
            </button>
          </li>

          <!-- Opción Planes -->
          <li class="group">
            <button 
              class="flex items-center w-full text-left px-4 py-2 hover:bg-gray-100"
              @click="goToPlans"
            >
              <i class="bx bxs-rocket text-lg text-gray-600 group-hover:text-black mr-2"></i>
              Planes
            </button>
          </li>

          <!-- Opción Soporte -->
          <li class="group">
            <button 
              class="flex items-center w-full text-left px-4 py-2 hover:bg-gray-100"
              @click="goToSupport"
            >
              <i class="bx bx-help-circle text-lg text-gray-600 group-hover:text-black mr-2"></i>
              Soporte
            </button>
          </li>

          <!-- Opción Cerrar sesión -->
          <li class="group">
            <button 
              class="flex items-center w-full text-left px-4 py-2 text-red-600 hover:bg-red-100"
              @click="logout"
            >
              <i class="bx bx-power-off text-lg text-red-500 group-hover:text-red-700 mr-2"></i>
              Cerrar sesión
            </button>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  data() {
    return {
      menuVisible: false, // Controla la visibilidad del submenú
    };
  },
  methods: {
    breadcrumbs() {
      // Obtiene la jerarquía de rutas actuales
      return this.$route
    },

    toggleMenu() {
      this.menuVisible = !this.menuVisible;
    },
    goToAccount() {
      this.menuVisible = false;
      this.$router.push("/account"); // Cambia a la ruta de la cuenta
    },
    goToPlans() {
      this.menuVisible = false;
      this.$router.push("/plans"); // Cambia a la ruta de los planes
    },
    goToSupport() {
      this.menuVisible = false;
      this.$router.push("/contact"); // Cambia a la ruta de soporte
    },
    async logout() {
      this.menuVisible = false;
      await this.$store.dispatch("user/logout"); // Cierra la sesión
      // Aquí puedes manejar la lógica de cierre de sesión
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.header{
  height: 73px; /* Altura fija para consistencia */
  z-index: 1000;
}
/* Estilo adicional para el submenú */
button:focus {
  outline: none;
}

.group:hover .group-hover\:text-black {
  color: black;
}

.group:hover .group-hover\:text-red-700 {
  color: #e3342f;
}
</style>
