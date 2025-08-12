<template>
  <div class="space-y-6">
    <!-- Mostrar el modal de carga si isLoading es true -->
    <LoadingModal v-if="isLoading" />

    <!-- Sección para el nombre de la base -->
    <div class="mb-4">
      <label for="baseName" class="block text-sm font-semibold mb-2">Nombre del repositorio:</label>
      <input 
        id="baseName" 
        v-model="newBaseName" 
        placeholder="Elegí un nombre para el repositorio" 
        class="w-full px-4 py-3 border-2 border-black rounded-lg"
        @blur="validateName"
      />
      <p v-if="nameError" class="text-red-500 text-sm mt-2">{{ nameError }}</p>
    </div>

    <!-- Sección para añadir URLs -->
    <div class="mb-4">
      <label for="url" class="block text-sm font-semibold mb-2">Agregar URL:</label>
      <div class="flex space-x-4">
        <input @keyup.enter="addUrl" id="url" v-model="newUrl" placeholder="Escribí una URL" 
              class="w-full px-3 py-2 border-2 border-black rounded-lg"/>
        <BaseButton @click="addUrl" size="sm" variant="primary" :disabled="isLoading">Añadir</BaseButton>
      </div>
      <p v-if="urlError" class="text-red-500 text-sm mt-2">{{ urlError }}</p>
    </div>

    <!-- Sección para seleccionar archivos -->
    <div class="mb-4">
      <label for="files" class="block text-sm font-semibold">Seleccionar archivos:</label>
      <input
        type="file"
        multiple
        id="files"
        @change="handleFileSelection"
        accept=".pdf,.doc,.docx,.txt"
        class="block w-full text-sm text-black file:mr-4 mt-2 file:py-2 file:px-2 file:border-2 file:border-black file:rounded-lg file:bg-white file:hover:bg-yellow-400"
        :disabled="isLoading"
      />
    </div>

    <!-- Sección de elementos seleccionados (archivos y URLs) -->
    <div v-if="tempFiles.length || tempUrls.length" class="mb-4">
      <h3 class="text-lg font-bold mb-2">Elementos seleccionados:</h3>
      <ul class="space-y-4">
        <!-- Archivos -->
        <li v-for="(file, index) in tempFiles" :key="file.name" 
            class="flex items-center justify-between bg-gray-100 p-3 border-2 border-black rounded-lg">
          <span class="text-sm">{{ file.name }}</span>
          <button @click="removeTempFile(index)" class="text-red-500 font-bold text-xs hover:underline" :disabled="isLoading">Eliminar</button>
        </li>
        <!-- URLs -->
        <li v-for="(url, index) in tempUrls" :key="url" 
            class="flex items-center justify-between bg-gray-100 p-3 border-2 border-black rounded-lg">
          <span class="text-sm">{{ url }}</span>
          <button @click="removeTempUrl(index)" class="text-red-500 font-bold text-xs hover:underline" :disabled="isLoading">Eliminar</button>
        </li>
      </ul>
    </div>

    <!-- Muestra el error si hay archivos no permitidos -->
    <p v-if="fileError" class="text-red-500 text-sm mt-2">{{ fileError }}</p>

    <!-- Modal de Actualización de Plan -->
    <UpgradePlanModal 
      :visible="showUpgradeModal" 
      @close="closeUpgradeModal"
      title="Límite de Repositorios"
      description="Has alcanzado el límite de repositorios para tu plan actual. Actualiza tu plan para crear más repositorios y almacenar más información."
    />

    <!-- Botones de acción -->
    <div class="flex justify-end space-x-4">
      <BaseButton variant="outline" size="sm" @click="$emit('cancel')" :disabled="isLoading">Cancelar</BaseButton>
      <BaseButton 
        variant="primary" 
        size="sm" 
        @click="confirmCreate" 
        :disabled="isLoading" 
      >
        <span v-if="isLoading">Creando...</span>
        <span v-else>Crear repositorio</span>
      </BaseButton>
    </div>
  </div>
</template>

<script>
import BaseButton from "./BaseButton.vue";
import LoadingModal from "./LoadingModal.vue";
import UpgradePlanModal from "./UpgradePlanModal.vue";

export default {
  components: { 
    BaseButton, 
    LoadingModal,
    UpgradePlanModal 
  },
  props: {
    existingNames: {
      type: Array,
      default: () => [],
    }
  },
  data() {
    return {
      newBaseName: "",
      tempFiles: [],
      tempUrls: [],
      newUrl: "",
      fileError: null,
      urlError: null,
      nameError: null,
      isLoading: false,
      showUpgradeModal: false,
      allowedFileTypes: [
          "application/pdf", // PDF
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // DOCX
          "text/plain", // TXT
      ]
    };
  },
  methods: {
    validateName() {
      if (!this.newBaseName) {
        this.nameError = "El nombre del repositorio no puede estar vacío.";
      } else {
        this.nameError = null;
      }
    },
    addUrl() {
      const urlRegex = /^(https?:\/\/)?([\w.-]+)\.([a-z]{2,})([\/\w .-]*)*\/?$/;
      this.urlError = null;

      if (!urlRegex.test(this.newUrl) && this.newUrl !== "") {
        this.urlError = "Por favor, introduce una URL válida.";
      } else if (this.tempUrls.includes(this.newUrl)) {
        this.urlError = "Esta URL ya ha sido agregada.";
      } else if (this.newUrl === "") {
      } else {
        this.tempUrls.push(this.newUrl);
        this.newUrl = "";
      }
    },
    handleFileSelection(event) {
      const files = Array.from(event.target.files);
      this.fileError = null;
      const invalidFiles = [];


      files.forEach((file) => {
        if (!this.allowedFileTypes.includes(file.type)) {
          invalidFiles.push(`${file.name} no es un tipo permitido.`);
        } else if (file.size > this.maxFileSize) {
          invalidFiles.push(`${file.name} supera el tamaño máximo permitido (4 MB).`);
        } else {
          this.tempFiles.push(file);
        }
      });

      if (invalidFiles.length > 0) {
        this.fileError = invalidFiles.join(" ");
      }
    },
    removeTempFile(index) {
      this.tempFiles.splice(index, 1);
    },
    removeTempUrl(index) {
      this.tempUrls.splice(index, 1);
    },
    async confirmCreate() {
      // Evitar múltiples envíos mientras está cargando
      if (this.isLoading) {
        console.log('Operación en progreso, por favor espere...');
        return;
      }

      try {
        this.isLoading = true;
        
        // Validar nombre
        this.validateName();
        if (this.nameError) {
          return;
        }

        // Verificar si el nombre ya existe
        if (this.existingNames.includes(this.newBaseName)) {
          this.nameError = "El nombre del repositorio ya existe. Por favor, elige otro nombre.";
          console.error("Error: Intento de crear un repositorio con un nombre existente.");
          return;
        }

        // Validar que haya archivos o URLs
        if (!this.newBaseName) {
          this.fileError = "Por favor, ingresá un nombre para el repositorio.";
          return;
        }

        if (!this.tempFiles.length && !this.tempUrls.length) {
          this.fileError = "Por favor, seleccioná al menos un archivo o URL.";
          return;
        }

        // Crear el repositorio
        const response = await this.$store.dispatch("assistant/createKnowledgeBase", {
          name: this.newBaseName,
          files: this.tempFiles,
          urls: this.tempUrls,
        });

        this.$emit("create", response);

      } catch (error) {
        if (error.message === 'No tienes más repositorios de información disponibles.') {
          this.showUpgradeModal = true;
        } else {
          console.error("Error al crear el repositorio:", error);
          this.fileError = error.message;
        }
      } finally {
        this.isLoading = false;
      }
    },

    closeUpgradeModal() {
      this.showUpgradeModal = false;
      this.$emit('cancel');
    },
  },
};
</script> 