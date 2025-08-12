<template>
  <li class="w-full md:w-auto mb-1">
    <router-link
      :to="linkTo"
      class="flex items-center justify-center md:justify-start h-16 md:h-12 transform transition-transform ease-in duration-200 px-2 rounded-lg w-full"
      :class="isSelected 
        ? 'bg-yellow-400 text-black' 
        : 'text-gray-800 hover:bg-yellow-300 hover:text-black'"
      @click="selectLink"
    >
      <div class="flex items-center justify-center w-full md:w-auto items-container">
        <!-- Icon (always visible) -->
        <span
          class="inline-flex items-center justify-center h-12 w-10 text-2xl"
          :class="isSelected ? 'text-black' : 'text-gray-600'"
        >
          <i :class="`bx ${icon}`"></i>
        </span>

        <!-- Title (visible below icon on mobile and inline on desktop) -->
        <span class="text-xs md:text-sm font-medium text-center md:text-left mt-1 md:mt-0">
          {{ title }}
        </span>

        <!-- Show notification badge if exists -->
        <span
          v-if="notification"
          class="ml-auto md:ml-0 md:mr-6 text-sm bg-red-200 rounded-full px-3 py-px text-red-600"
        >
          {{ notification }}
        </span>
      </div>
    </router-link>
  </li>
</template>

<script>
export default {
  props: {
    icon: {
      type: String,
      required: true,
    },
    linkTo: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    notification: {
      type: [Number, String],
      default: null,
    },
    isSelected: {
      type: Boolean,
      default: false, // Prop to determine if the link is selected
    },
  },
  methods: {
    selectLink() {
      this.$emit("select"); // Emit an event to notify the parent that this link is selected
    },
  },
};
</script>

<style scoped>
/* Custom styles for hover and selected states */
.hover\:bg-yellow-300:hover {
  background-color: #ffdf29; /* Yellow for hover */
}

.bg-yellow-400 {
  background-color: #fac525; /* Yellow for selected */
}

.text-gray-800 {
  color: #2C2C2C; /* Dark gray for default text */
}

.text-gray-600 {
  color: #4A4A4A; /* Slightly lighter gray for icons */
}

.text-black {
  color: #000000; /* Black for selected text */
}

.bg-red-200 {
  background-color: #FFCDD2; /* Light red for notification background */
}

.text-red-600 {
  color: #C62828; /* Darker red for notification text */
}

@media (max-width: 768px) {
  .items-container {
    display: flex;
    align-items: center;
    flex-direction: column;
  }
}
</style>
