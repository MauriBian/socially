<template>
  <div class="min-h-screen w-full bg-gradient-to-br from-gray-50 to-white flex justify-center items-center">
    <!-- Contenido principal -->
    <div class="max-w-7xl mx-auto px-4 py-12">
      <div class="flex flex-wrap justify-center gap-8">
        <PlanCard v-for="plan in plans" 
                 :key="plan.id" 
                 :plan="plan" 
                 class="mb-5"
                 icon="bx bx-trending-up"
                 :title="plan.name"
                 :price="plan.name != 'Enterprise' ? '$' + plan.price.toString() : 'Contactar'"
                 :description="plan.description"
                 :features="filterPlanFeatures(plan.businessLimits)"
                 buttonText="Probar gratis"
                 :buttonVariant="plan.name == 'Advanced' ? 'secondary' : 'black'"
                 :isSpecial="plan.name == 'Advanced'"
                 @button-click="handleSubscribe(plan)"/>
      </div>
    </div>
  </div>
</template>

<script>
import PlanCard from '../components/ui/PlanCard.vue';

export default {
  data () {
    return {
      plans: [],
      actualPlan: null
    }
  },
  async created () {
      await this.$store.dispatch('plans/getAllPlans');
      this.plans = this.$store.getters['plans/getAllPlans'];
      this.plans = this.plans.filter(plan => plan.name !== 'Free');
  },
  components: {
    PlanCard,
  },
  methods: {
    filterPlanFeatures(businessLimits) {
      if (!businessLimits) return [];
      const excludedKeys = ['users', 'socialPublications'];
      return Object.entries(businessLimits)
        .filter(([key]) => !excludedKeys.includes(key))
        .map(([_, value]) => value)
        .filter(value => value !== '');
    },
    handleSubscribe(plan) {
      window.open('/login', '_blank');
    },
    handleContact(plan) {
      this.$router.push({ path: `/enterprise` });
    },
  },
};
</script>

<style scoped>
.min-h-screen {
  min-height: 100vh;
}

@media (max-width: 768px) {
  .min-h-screen {
    min-height: calc(100vh - 4rem); /* Ajustar para el padding inferior en móvil */
  }
}
</style>
