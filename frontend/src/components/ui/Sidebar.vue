<template>
  <div class="main-menu shadow-md flex sm:flex-col fixed sm:relative sm:h-screen sm:w-52 w-full bg-white sm:rounded-t-none overflow-hidden bottom-0 sm:bottom-auto">
    <!-- Logo (only visible on desktop) -->
    <div @click="() => $router.push('/')" class="hidden sm:flex items-center justify-center shadow-md w-full sm:w-auto">
      <img src="https://static.wixstatic.com/media/6fa813_d764777832cb49948a1d8b1ffa59a449~mv2.png" alt="Logo" class="logo" />
    </div>

    <!-- Sidebar Links -->
    <ul class="flex flex-row sm:flex-col w-full py-2 sm:py-4 justify-around sm:justify-start flex-grow">
      <SidebarLink
        v-for="(link, index) in links"
        :key="index"
        :icon="link.icon"
        :title="link.title"
        :linkTo="link.to"
        :notification="link.notification"
        :isSelected="selectedIndex === index"
        @select="handleSelect(index)"
      />
    </ul>
  </div>
</template>

<script>
import SidebarLink from "./SidebarLink.vue";

export default {
  components: {
    SidebarLink,
  },
  data() {
    return {
      selectedIndex: 0,
      links: [
        { title: "Inicio", icon: "bx-home", to: "/" },
        { title: "Asistentes", icon: "bx-bot", to: "/assistant" },
        { title: "Entrenamiento", icon: "bx-book", to: "/training" },
        { title: "Mercado Libre", icon: "bx-shopping-bag", to: "/mercadolibre" }
      ],
    };
  },
  methods: {
    handleSelect(index) {
      this.selectedIndex = index;
    },
  },
  created() {
    this.selectedIndex = this.links.findIndex(link => link.to === this.$route.path);
  },
};
</script>

<style scoped>
.logo {
  width: 35%;
}
.main-menu {
  z-index: 1000;
}
</style>
