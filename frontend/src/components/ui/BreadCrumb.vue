<template>
  <nav aria-label="breadcrumb">
    <ol class="breadcrumb" v-if="breadcrumbs.length > 1">
      <li
        v-for="(crumb, index) in breadcrumbs"
        :key="crumb?.path"
        :class="['breadcrumb-item', { active: index === breadcrumbs.length - 1 }]"
        aria-current="page"
      >
        <router-link
          v-if="index !== breadcrumbs.length - 1"
          :to="crumb?.path"
        >
          {{ crumb.name }}
        </router-link>
        <span v-else>{{ crumb.name }}</span>
        <span v-if="index !== breadcrumbs.length - 1" class="breadcrumb-separator"> ></span>
      </li>
    </ol>
  </nav>
</template>

<script>
export default {
  name: "Breadcrumbs",
  data() {
    return {
      breadcrumbs: []
    };
  },
  watch: {
    // Observa los cambios en la ruta
    $route: {
      immediate: true,
      handler() {
        this.updateBreadcrumbs();
      },
    },
  },
  methods: {
    updateBreadcrumbs() {
      const param = this.$route.params;
      const id = param.id;
      this.breadcrumbs = this.$route.matched.filter((route) => {
        console.log()
        if (route.path.split('/')[route.path.split('/').length - 1] == ':id') {
          route.path = route.path.replace(':id', id);
        }
        return route.name && !route.name.includes('Component')  && route.name !== 'Home';
      }).map((route) => {
        return {
          path: route.path,
          name: route.name,
        }
      });
    },
  },
  created() {
    // Inicializa los breadcrumbs cuando el componente se monta
    this.updateBreadcrumbs();
  },
};
</script>


<style scoped>
.breadcrumb {
  display: flex;
  align-items: center;
  list-style: none;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  padding-left: 2.5rem;
  margin: 0;
  background-color: #f8f9fa; /* Fondo claro */
  border-radius: 0.25rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); /* Sombra sutil */
}

.breadcrumb-item {
  font-size: 1rem;
  color: #41a6ff; /* Gris oscuro para el item */
  text-decoration: none;
}

.breadcrumb-item:hover a {
  text-decoration: underline;
}

.breadcrumb-item.active {
  font-weight: bold;
  color: #495057; /* Gris oscuro para el item activo */
}

.breadcrumb-item a {
  text-decoration: none;
  color: inherit; /* Mantiene el color definido por el estado */
  transition: color 0.2s ease-in-out;
}

.breadcrumb-item a:hover {
  color: #0056b3; /* Azul más oscuro para hover */
}

.breadcrumb-separator {
  color: #6c757d; /* Gris para el separador */
}

</style>