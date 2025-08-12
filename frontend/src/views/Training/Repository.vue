<template>
    <div class="files-screen p-6" @click="closeMenu">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold mb-6"> {{ newBaseName }}</h1>
        <BaseButton variant="primary" size="md" @click="uploadFile">
          Subir archivo
        </BaseButton>
      </div>

      <!-- Mostrar el modal de carga si isLoading es true -->
      <LoadingModal v-if="isLoading" />

      <Modal v-if="isCreateModalOpen" @close="closeCreateModal">
        <div class="flex items-center mb-4">
          <h2 class="text-2xl font-bold mr-4">Subí archivos al repositorio de información</h2>
          <HelpButton 
            class="mt-2"
            :message="
              'Podés subir archivos de tu sitio web o cargando archivos compatibles (PDF, Word, Excel, etc.).'
            " 
            variant="warning" 
          />
        </div>

        <div class="space-y-6">

          <!-- Sección para añadir URLs -->
          <div class="mb-4">
            <label for="url" class="block text-sm font-semibold mb-2">Agregar URL:</label>
            <div class="flex space-x-4">
              <input @keyup.enter="addUrl" id="url" v-model="newUrl" placeholder="Escribí una URL" 
                    class="w-full px-3 py-2 border-2 border-black rounded-lg"/>
              <BaseButton @click="addUrl" size="sm" variant="primary">Añadir</BaseButton>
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
                <button @click="removeTempFile(index)" class="text-red-500 font-bold text-xs hover:underline">Eliminar</button>
              </li>
              <!-- URLs -->
              <li v-for="(url, index) in tempUrls" :key="url" 
                  class="flex items-center justify-between bg-gray-100 p-3 border-2 border-black rounded-lg">
                <span class="text-sm">{{ url }}</span>
                <button @click="removeTempUrl(index)" class="text-red-500 font-bold text-xs hover:underline">Eliminar</button>
              </li>
            </ul>
          </div>

          <!-- Muestra el error si hay archivos no permitidos -->
          <p v-if="fileError" class="text-red-500 text-sm mt-2">{{ fileError }}</p>

          <!-- Botones de acción -->
          <div class="flex justify-end space-x-4">
            <BaseButton variant="outline" size="sm" @click="closeCreateModal">Cancelar</BaseButton>
            <BaseButton 
              variant="primary" 
              size="sm" 
              @click="confirmCreate" 
              :disabled="isLoading" 
            >
              <span v-if="isLoading">Creando...</span>
              <span v-else>Subir archivos</span>
            </BaseButton>
          </div>
        </div>
      </Modal>

      <div class="files-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="file in files"
          :key="file.id"
          class="file-card bg-white shadow-md rounded-lg p-4 flex flex-col items-center justify-center text-center border transitionrelative"
          @click.stop
        >
          <!-- Ícono según el tipo de archivo -->
          <i
            :class="getFileIcon(file.fileName?.split('.')[1])"
            class="text-6xl mb-3"
          ></i>
          <!-- Nombre del archivo editable -->
          <div v-if="file.isEditing">
            <input
              v-model="file.fileName"
              @blur="saveFileName(file)"
              @keyup.enter="saveFileName(file)"
              class="border border-gray-300 rounded p-1 text-center w-full"
              autofocus
            />
          </div>
          <p
            v-else
            class="text-gray-700 font-medium cursor-pointer"
            @click="editFileName(file)"
          >
            {{ file.fileName }}
          </p>
          <button
            class="absolute top-3 right-3 hover:text-gray-500"
            @click="toggleMenu(file.id)"
          >
            <i class="bx bx-dots-horizontal-rounded text-xl"></i>
          </button>
          <!-- Menú de opciones -->
          <div
            v-if="activeMenu === file.id"
            class="menu bg-white shadow-lg rounded-lg absolute top-10 right-3 z-10 border"
          >
            <ul>
              <li
                class="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                @click="editFileName(file)"
              >
                Cambiar nombre
              </li>
              <li
                class="p-2 hover:bg-gray-100 cursor-pointer text-sm text-red-500"
                @click="confirmDelete(file)"
              >
                Eliminar
              </li>
            </ul>
          </div>
        </div>
      </div>
  
      <!-- Modal de confirmación -->
      <ModalConfirmation
        v-if="showDeleteModal"
        :visible="showDeleteModal"
        title="¿Estás seguro?"
        :message="'¿Deseas eliminar este archivo?'"
        :highlight="fileToDelete ? fileToDelete.fileName : ''"
        :onCancel="cancelDelete"
        :onConfirm="performDelete"
      />
    </div>
  </template>
  
  <script>
  import ModalConfirmation from "@/components/ui/ModalConfirmation.vue";
  import BaseButton from "@/components/ui/BaseButton.vue";
  import Modal from "@/components/ui/Modal.vue";
  import HelpButton from "@/components/ui/HelpButton.vue";
  import LoadingModal from "@/components/ui/LoadingModal.vue";
  
  export default {
    components: {
      ModalConfirmation,
      BaseButton,
      Modal,
      HelpButton,
      LoadingModal
    },
    async created() {
      const id = this.$route.params.id;
      this.files = await this.$store.dispatch("assistant/getKnowledgeBaseFiles", id);
      await this.$store.dispatch('assistant/getKnowledgeBases');
      this.folders =
        this.$store.getters['assistant/getKnowledgeBases'].vectorStore.map((folder) => ({
          ...folder,
          isEditing: false, // Agrega una propiedad para controlar el modo de edición
        })) || [];

      this.newBaseName = this.folders.find(folder => folder.id === id).name;
    },
    data() {
      return {
        files: [
        ], // Listado de archivos
        activeMenu: null, // Para rastrear qué menú está abierto
        showDeleteModal: false, // Controla la visibilidad del modal
        fileToDelete: null, // Archivo a eliminar
        isLoading: false,
        folders: [],
        isCreateModalOpen: false,
        newBaseName: "",
        tempFiles: [],
        tempUrls: [],
        newUrl: "",
        fileError: null,
        urlError: null,
        allowedFileTypes: [
          "application/pdf", // PDF
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // DOCX
          "text/plain", // TXT
        ]
      };
    },
    methods: {
      getFileIcon(type) {
        // Devuelve la clase de ícono según el tipo de archivo
        switch (type) {
          case "pdf":
            return "bx bxs-file-pdf text-red-500";
          case "docx":
            return "bx bxs-file-doc text-blue-500";
          case "txt":
            return "bx bxs-file text-gray-500";
          case "pptx":
            return "bx bxs-file-ppt text-orange-500";
          default:
            return "bx bx-world text-blue-500";
        }
      },
      toggleMenu(fileId) {
        this.activeMenu = this.activeMenu === fileId ? null : fileId;
      },
      closeCreateModal() {
        this.isCreateModalOpen = false;
        this.newBaseName = "";
        this.newUrl = "";
        this.tempFiles = [];
        this.tempUrls = [];
        this.fileError = null;
        this.urlError = null;
      },
      openCreateModal() {
        this.isCreateModalOpen = true;
      },
      closeMenu() {
        this.activeMenu = null;
      },
      addUrl() {
        const urlRegex = /^(https?:\/\/)?([\w.-]+)\.([a-z]{2,})([\/\w .-]*)*\/?$/;
        this.urlError = null; // Restablece cualquier error anterior

        if (!urlRegex.test(this.newUrl) && this.newUrl !== "") {
          this.urlError = "Por favor, introduce una URL válida.";
        } else if (this.tempUrls.includes(this.newUrl)) {
          this.urlError = "Esta URL ya ha sido agregada.";
        } else if (this.newUrl === "") {
        }
         else {
          this.tempUrls.push(this.newUrl);
          this.newUrl = ""; // Limpia el campo de entrada
        }
      },
      removeTempFile(index) {
        this.tempFiles.splice(index, 1);
      },
      removeTempUrl(index) {
        this.tempUrls.splice(index, 1);
      },
      handleFileSelection(event) {
        const files = Array.from(event.target.files);
        this.fileError = null; // Restablece cualquier error anterior
        const invalidFiles = [];

        // Validación de archivos
        files.forEach((file) => {
          if (!this.allowedFileTypes.includes(file.type)) {
            invalidFiles.push(`${file.name} no es un tipo permitido.`);
          } else if (file.size > this.maxFileSize) {
            invalidFiles.push(`${file.name} supera el tamaño máximo permitido (4 MB).`);
          } else {
            this.tempFiles.push(file);
          }
        });

        // Mostrar errores si hay archivos inválidos
        if (invalidFiles.length > 0) {
          this.fileError = invalidFiles.join(" ");
        }
      },
      async confirmCreate() {
        if (this.isLoading) return;

        if (this.tempFiles.length || this.tempUrls.length) {
          this.isLoading = true; // Establecer isLoading en true antes de la operación
          try {
            const id = this.$route.params.id;
            this.newBaseName = this.folders.find(folder => folder.id === id).name;

            // Emitir datos
            this.$emit("update:modelValue", {
              name: this.newBaseName,
              files: this.tempFiles,
              urls: this.tempUrls,
            });

            // Llamar a la acción de la tienda
            const response = await this.$store.dispatch("assistant/uploadFilesToKnowledgeBase", {
              name: this.newBaseName,
              files: this.tempFiles,
              urls: this.tempUrls,
              knowledgeId: this.$route.params.id
            });

            for (const file of response) {
              this.files.push(file)
            }

            // Cerrar el modal de creación
            this.closeCreateModal();
          } catch (error) {
            console.error("Error al subir archivos al repositorio de información:", error);
            this.fileError = "Hubo un error al subir archivos al repositorio de información.";
          } finally {
            this.isLoading = false; // Restablecer isLoading a false después de la operación
          }
        } else {
          if (!this.isLoading)  {
            this.fileError = "Por favor, ingrese un nombre y seleccione archivos o URLs.";
          }
        }
      },
      editFileName(file) {
        file.isEditing = true; // Activa el modo de edición
        this.closeMenu();
      },
      async saveFileName(file) {
        file.isEditing = false; // Desactiva el modo de edición
        if (!this.isLoading) {
          this.isLoading = true;
          await this.$store.dispatch("assistant/editFileName", {
            fileId: file.id,
            knowledgeId: this.$route.params.id,
            name: file.fileName
          });
          this.isLoading = false;
        }
      },
      confirmDelete(file) {
        this.fileToDelete = file;
        this.showDeleteModal = true;
        this.closeMenu();
      },
      cancelDelete() {
        this.showDeleteModal = false;
        this.fileToDelete = null;
      },
      async performDelete() {
        if (this.fileToDelete && !this.isLoading) {
          this.isLoading = true;
          this.files = this.files.filter((f) => f.id !== this.fileToDelete.id);
          await this.$store.dispatch("assistant/deleteFile", {
            fileId: this.fileToDelete.id,
            knowledgeId: this.$route.params.id
          });
          this.isLoading = false;
          this.fileToDelete = null;
        }
        this.cancelDelete();
      },
      uploadFile() {
        this.isCreateModalOpen = true;
        this.closeMenu();
        this.openCreateModal();
      },
    },
  };
  </script>
  
  <style scoped>
  @media (min-width: 1024px) {
    .files-screen {
      height: 100%;
    }
  }

  
  .file-card {
    position: relative;
  }
  
  .menu {
    width: 150px;
  }
  
  .file-card i {
    animation: pop-in 0.5s ease-out;
  }
  
  @keyframes pop-in {
    0% {
      transform: scale(0);
      opacity: 0;
    }
    80% {
      transform: scale(1.2);
      opacity: 1;
    }
    100% {
      transform: scale(1);
    }
  }
  
  @media (max-width: 768px) {
    .files-screen {
      padding-bottom: 10vh;
    }
  }
  </style>
  