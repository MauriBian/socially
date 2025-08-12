<template>
  <div class="auth flex justify-center items-center min-h-screen">
    <router-view /> <!-- Render login or other pages -->
  </div>
</template>

<script>
export default {
  name: 'AuthLayout',
};
</script>

<style scoped>
.auth {
  width: 100%;
}
/* Add custom styles here */
</style>
