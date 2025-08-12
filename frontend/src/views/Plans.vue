<template>
  <div class="layout-container flex">

    <!-- Contenido principal -->
    <div class="main-content flex-1 flex flex-col items-center">
      <div class="container items-center justify-center w-full flex flex-col">
        <div class="flex flex-wrap justify-center gap-8">
          <PlanCard v-for="plan in plans" :key="plan.id" :plan="plan" 
            class="mb-5"
            icon="bx bx-trending-up"
            :title="plan.name"
            :isCurrentPlan="actualPlan && plan.dlocalPlanId == actualPlan.dlocalPlanId"
            :price="plan.name != 'Enterprise' ? '$' + plan.price.toString() : 'Contactar'"
            :description="plan.description"
            :features="filterPlanFeatures(plan.businessLimits)"
            buttonText="Subscribirse"
            :buttonVariant="plan.name == 'Advanced' ? 'secondary' : 'black'"
            :isSpecial="plan.name == 'Advanced'"
            @button-click="handleSubscribe(plan)"/>
        </div>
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
      actualPlan: null,
      isLoading: false
    }
  },
  async created () {
      await this.$store.dispatch('plans/getAllPlans');
      this.plans = this.$store.getters['plans/getAllPlans'];
      this.plans = this.plans.filter(plan => plan.name !== 'Free');
      const user = this.$store.getters['user/getUser'];
      if (user.account.subscription) {
        this.actualPlan = this.plans.find(plan => plan.dlocalPlanId == user.account.subscription.planId);
      }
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
      try {
        if (!this.isLoading) {
          if (plan.name === 'Enterprise') {
            this.$router.push({ path: `/enterprise` });
            return
          }
          const dlocalUrl = plan.subscriptionUrl;
          const userMail = this.$store.getters['user/getUser'].email;
          window.open(dlocalUrl + '?email=' + userMail, '_blank');
          this.isLoading = false;
        }

      } catch (error) {
        console.error('Error al suscribirse:', error);
        this.isLoading = false;
      }

    },
    handleContact(plan) {
      this.$router.push({ path: `/enterprise` });
    },
  },
};
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100%
}

@media (min-width: 1024px) {
.container {
  height: 100%;
}
}

.main-content {
  flex-grow: 1; /* El contenido principal ocupa el resto del espacio disponible */
  overflow-y: auto;
}

/* Responsividad para dispositivos móviles */
@media (max-width: 768px) {
  .layout-container {
    flex-direction: column;
    padding-bottom: 8vh;
  }



  .sidebar {
    width: 100%; /* En móvil, el sidebar ocupa el 100% de ancho */
  }
}

</style>
