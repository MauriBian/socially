<template>
    <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div class="bg-white border-2 border-black rounded-lg w-[500px] lg:w-[700px] p-8 shadow-lg">
        <slot></slot>
        <button @click="closeModal" class="absolute top-2 right-2 text-red-500">X</button>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    methods: {
      closeModal() {
        this.$emit('close'); // Emitir el evento 'close' para cerrar el modal
      }
    }
  };
  </script>
  