<template>
  <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
    <div class="bg-white p-8 rounded-lg shadow-lg text-center">
      <i class='bx bxs-coffee-togo text-6xl text-yellow-600 mb-4'></i>
      <div class="progress-bar">
        <div class="progress"></div>
      </div>
      <p class="text-xl font-semibold mt-4">Estamos trabajando para vos...</p>
      <p class="text-sm text-gray-600 mt-2">Tomate un café mientras terminamos.</p>
    </div>
  </div>
</template>

<style scoped>
.fixed {
  z-index: 2000; /* Asegúrate de que el z-index sea suficientemente alto */
}
.progress-bar {
  width: 100%;
  height: 10px;
  background-color: #f0e68c; /* Color amarillo claro */
  border-radius: 5px;
  overflow: hidden;
  margin-top: 20px;
}

.progress {
  width: 0;
  height: 100%;
  background-color: #ffd700; /* Color dorado */
  animation: loading 3s infinite;
}

@keyframes loading {
  0% { width: 0; }
  50% { width: 100%; }
  100% { width: 0; }
}
</style> 