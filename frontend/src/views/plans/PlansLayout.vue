<template>
    <div class="planLayout-container">
        <!-- Contenido dinámico (router-view) -->
        <main class="flex-1">
          <router-view />
        </main>
    </div>
  </template>
  
  <script>

  
  export default {
    components: {
    },
  };
  </script>
  
  <style scoped>
    .planLayout-container {
      display: flex;
      height: 85vh;
      flex-direction: column;
    }
  /* Opcional: Asegura que los componentes ocupen el espacio apropiado */
  </style>
  