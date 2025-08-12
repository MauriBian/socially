<template>
  <div class="flex h-screen">
    <!-- Sidebar siempre a la izquierda -->
    <SideBar />

    <!-- Contenedor principal: Header + contenido dinámico -->
    <div class="flex flex-col flex-1">
      <!-- Header -->
      <Header />

      <breadcrumbs />

      <!-- Contenido dinámico (router-view) -->
      <main class="flex-1 overflow-y-auto">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
import SideBar from "../components/ui/Sidebar.vue";
import Header from "../components/ui/Header.vue";
import Breadcrumbs from "../components/ui/BreadCrumb.vue";

export default {
  components: {
    SideBar,
    Header,
    Breadcrumbs,
  },
};
</script>

<style scoped>
/* Opcional: Asegura que los componentes ocupen el espacio apropiado */
</style>
