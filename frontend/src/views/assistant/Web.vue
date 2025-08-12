<template>
  <div class="script-instructions-container flex flex-col ">
    <div class="mt-6 bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full border-2 border-black">
      <!-- Título principal -->
      <h1 class="text-2xl font-bold text-center text-gray-800 mb-6">
        Agregar el asistente a tu página web
      </h1>

      <!-- Explicación -->
      <p class="text-gray-900 mb-4 text-justify leading-relaxed">
        Para integrar el asistente en tu página web, sigue estos pasos:
      </p>
      <ol class="list-decimal list-inside text-gray-700 mb-6 leading-relaxed">
        <li>Copia el siguiente código.</li>
        <li>Pega el código dentro del archivo HTML de tu página, justo antes de la etiqueta <code>&lt;/body&gt;</code>.</li>
        <li>Guarda los cambios y abre tu página en el navegador. ¡El asistente aparecerá automáticamente!</li>
      </ol>

      <!-- Bloque de código -->
      <div class="bg-gray-200 p-4 rounded-md text-sm font-mono text-gray-800 mb-4">
        <pre>
          {{ scriptCode }}
        </pre>
        <!-- Botón para copiar -->
        <button 
          @click="copyScript"
          class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm shadow-md"
        >
          {{ isCopy ? "Copiado" : "Copiar" }}
        </button>
      </div>

      <!-- Consejos -->
      <div class="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-400 text-blue-800 mb-6">
        <h3 class="font-bold mb-2">Consejos:</h3>
        <ul class="list-disc list-inside">
          <li>Asegúrate de que tu página tenga conexión a internet para cargar el widget.</li>
          <li>Si tienes dudas, consulta con quien desarrolló tu página web.</li>
        </ul>
      </div>

      <!-- Botón de regreso -->
      <div class="text-center">
        <BaseButton variant="primary" @click="goBack">Volver</BaseButton>
      </div>
    </div>
  </div>
</template>

<script>
import BaseButton from "@/components/ui/BaseButton.vue";
import { scriptCode } from "@/utils/scriptCode";
export default {
  components: {
    BaseButton,
  },
  data() {
    return {
      scriptCode: '',
      isCopy: false
    }
  },
  created() {
    this.scriptCode = scriptCode(this.$route.params.id)
  },
  methods: {
    copyScript() {
      this.isCopy = true;
      navigator.clipboard.writeText(this.scriptCode).then(() => {
        setTimeout(() => {
          this.isCopy = false;
        }, 1000);
      });
    },
    goBack() {
      this.$router.push({ path: "/assistant" });
    },
  },
};
</script>

<style scoped>
/* Contenedor principal */
.script-instructions-container {
  display: flex;
  align-items: center;
}

/* Estilo del bloque del contenido principal */
.bg-white {
  max-width: 100%;
  width: 100%;
  padding: 2rem; /* Ajuste de padding para pantallas pequeñas */
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  border: 2px solid #000; /* Borde negro */
}

/* Ajuste para pantallas más grandes */
@media (min-width: 768px) {
  .bg-white {
    max-width: 720px; /* Limita el ancho en pantallas más grandes */
  }
}

/* Estilo del bloque de código */
pre {
  white-space: pre-wrap;
  word-break: break-word;
  overflow-x: auto;
  margin-bottom: 1rem; /* Agrega margen para evitar que se superponga el contenido */
}

.bg-blue-50 {
  padding: 1rem;
  border-left: 4px solid #3b82f6;
}

/* Responsividad */
@media (max-width: 768px) {
  .script-instructions-container {
    padding-bottom: 6rem; /* Mayor margen inferior en pantallas pequeñas para evitar la superposición */
  }

  .bg-white {
    width: 100%; /* Asegura que el bloque ocupe todo el ancho disponible */
  }

  .bg-blue-50 {
    padding: 0.75rem; /* Ajusta el padding */
  }
}
</style>
