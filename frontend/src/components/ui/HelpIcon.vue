<template>
  <div class="inline-flex relative group">
    <div class="text-gray-500 cursor-help">
      <i class="bx bx-info-circle"></i>
    </div>
    <div class="absolute z-10 bottom-full mb-2 w-64 p-3 bg-black text-white text-xs rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform -translate-x-1/2 left-1/2">
      <div class="relative">
        {{ message }}
        <!-- Flecha para el tooltip -->
        <div class="absolute w-3 h-3 bg-black transform rotate-45 -bottom-1.5 left-1/2 -ml-1.5"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HelpIcon',
  props: {
    message: {
      type: String,
      required: true
    }
  }
}
</script> 