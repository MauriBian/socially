<template>
    <div class="plan-container">
        <iframe 
        :src="url"
        width="100%"
        height="100%"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        >
        </iframe>
    </div>
</template>

<script>
export default {
  data() {
    return {
      planId: null,
      plan: null,
      url: ''
    }
  },
  async created() {
    this.planId = this.$route.params.plan;
    await this.$store.dispatch('plans/getPlan', this.planId);
    this.plan = this.$store.getters['plans/getPlan'];
    this.url = this.plan.subscriptionUrl

  }
}
</script>

<style scoped>
.plan-container {
    width: 100%;
    height: 100%;
}
</style>
