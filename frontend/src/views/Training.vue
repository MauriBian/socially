<template>
  <div class="knowledge-base-screen p-6" @click="closeMenu">
    <LoadingModal v-if="isLoading" />

    <Modal v-if="isCreateModalOpen" @close="closeCreateModal">
      <CreateRepositoryForm
        @create="handleCreate"
        @cancel="closeCreateModal"
        :existingNames="knowledgeBaseNames"
      />
    </Modal>

    <!-- Skeleton Loading -->
    <template v-if="isInitialLoading">
      <div class="space-y-6">
        <!-- Header Skeleton -->
        <div class="flex items-center justify-between mb-6">
          <div class="h-8 w-64 bg-gray-200 rounded animate-pulse"></div>
          <div class="h-10 w-40 bg-gray-200 rounded animate-pulse"></div>
        </div>

        <!-- Folders Grid Skeleton -->
        <div class="folders-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div v-for="n in 8" :key="n" 
               class="folder-card bg-white shadow-md rounded-lg p-6 flex flex-col items-center justify-center text-center border relative animate-pulse">
            <!-- Folder Icon Skeleton -->
            <div class="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
            <!-- Folder Name Skeleton -->
            <div class="h-4 w-32 bg-gray-200 rounded"></div>
            <!-- Menu Button Skeleton -->
            <div class="absolute top-3 right-3 w-8 h-8 bg-gray-200 rounded-full"></div>
          </div>
        </div>
      </div>
    </template>

    <!-- Contenido Real -->
    <template v-else>
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold mb-6">Mis repositorios</h1>
        <BaseButton variant="primary" size="md" @click="openCreateModal">
          Crear repositorio
        </BaseButton>
      </div>
      <div class="folders-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <template v-if="folders.length">
          <div
            v-for="folder in folders"
            :key="folder.id"
            class="folder-card bg-white shadow-md rounded-lg p-4 flex flex-col items-center justify-center text-center border hover:shadow-lg transition cursor-pointer relative"
            @click.stop="openFolder(folder)"
          >
            <i class="bx bx-folder text-6xl text-yellow-500 mb-3"></i>
            <div v-if="folder.isEditing">
              <input
                v-model="folder.name"
                @blur="saveFolderName(folder)"
                @keyup.enter="saveFolderName(folder)"
                class="border border-gray-300 rounded p-1 text-center w-full"
                autofocus
              />
            </div>
            <p
              v-else
              class="text-gray-700 font-medium cursor-pointer"
              @click="editFolderName(folder)"
            >
              {{ folder.name }}
            </p>
            <button
              class="absolute top-3 right-3 hover:text-gray-500"
              @click="toggleMenu(folder.id)"
            >
              <i class="bx bx-dots-horizontal-rounded text-xl"></i>
            </button>
            <div
              v-if="activeMenu === folder.id"
              class="menu bg-white shadow-lg rounded-lg absolute top-10 right-3 z-10 border"
            >
              <ul>
                <li
                  class="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                  @click="editFolderName(folder)"
                >
                  Cambiar nombre
                </li>
                <li
                  class="p-2 hover:bg-gray-100 cursor-pointer text-sm text-red-500"
                  @click="confirmDelete(folder)"
                >
                  Eliminar
                </li>
              </ul>
            </div>
          </div>
        </template>

        <!-- Empty State -->
        <template v-else>
          <div class="col-span-full">
            <div class="max-w-md mx-auto bg-white rounded-xl border-2 border-black p-8">
              <!-- Ilustración -->
              <div class="mb-6 relative">
                <div class="w-24 h-24 mx-auto bg-yellow-100 rounded-full flex items-center justify-center">
                  <i class="bx bx-folder-plus text-5xl text-yellow-500"></i>
                </div>
                <!-- Decoración -->
              </div>

              <!-- Texto -->
              <h3 class="text-xl font-bold text-black mb-3">
                ¡Empezá a entrenar tu asistente!
              </h3>
              <p class="text-gray-600 mb-6">
                Creá tu primer repositorio para que tu asistente aprenda todo sobre tu negocio y pueda ayudarte mejor.
              </p>

              <!-- Acción principal -->
              <BaseButton
                @click="openCreateModal"
                variant="primary"
                class="w-full mb-4"
              >
                <i class="bx bx-folder-plus mr-2"></i>
                Crear primer repositorio
              </BaseButton>

              <!-- Tips -->
              <div class="mt-8 pt-6 border-t border-gray-200">
                <h4 class="font-medium text-black mb-3">
                  ¿Qué podés guardar en tus repositorios?
                </h4>
                <ul class="space-y-3 text-sm text-gray-600">
                  <li class="flex items-start gap-2">
                    <i class="bx bx-check-circle text-green-500 mt-0.5"></i>
                    <span>Info de tus productos y servicios</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <i class="bx bx-check-circle text-green-500 mt-0.5"></i>
                    <span>Políticas y procedimientos de tu empresa</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <i class="bx bx-check-circle text-green-500 mt-0.5"></i>
                    <span>Preguntas frecuentes con sus respuestas</span>
                  </li>
                  <li class="flex items-start gap-2">
                    <i class="bx bx-check-circle text-green-500 mt-0.5"></i>
                    <span>Documentación técnica y manuales</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </template>
      </div>
    </template>

    <ModalConfirmation
      v-if="showDeleteModal"
      :visible="showDeleteModal"
      title="¿Estás seguro?"
      :message="'¿Deseas eliminar el repositorio de información?'"
      :highlight="folderToDelete ? folderToDelete.name : ''"
      :onCancel="cancelDelete"
      :onConfirm="performDelete"
    />
  </div>
</template>

<script>
import ModalConfirmation from "@/components/ui/ModalConfirmation.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import Modal from "@/components/ui/Modal.vue";
import CreateRepositoryForm from "@/components/ui/CreateRepositoryForm.vue";
import LoadingModal from "@/components/ui/LoadingModal.vue";

export default {
  components: {
    ModalConfirmation,
    BaseButton,
    Modal,
    CreateRepositoryForm,
    LoadingModal
  },
  async created() {
    try {
      await this.$store.dispatch('assistant/getKnowledgeBases');
      this.knowledgeBases = this.$store.getters["assistant/getKnowledgeBases"].vectorStore || [];

      this.folders = this.$store.getters['assistant/getKnowledgeBases'].vectorStore.map((folder) => ({
        ...folder,
        isEditing: false,
      })) || [];
    } catch (error) {
      console.error('Error loading knowledge bases:', error);
    } finally {
      // Pequeño delay para mostrar el skeleton
      setTimeout(() => {
        this.isInitialLoading = false;
      }, 800);
    }
  },
  data() {
    return {
      folders: [],
      activeMenu: null,
      showDeleteModal: false,
      folderToDelete: null,
      isLoading: false,
      isInitialLoading: true,
      knowledgeBases: [],
      isCreateModalOpen: false,
    };
  },
  computed: {
    knowledgeBaseNames() {
      return this.knowledgeBases.map(base => base.name);
    }
  },
  methods: {
    toggleMenu(folderId) {
      this.activeMenu = this.activeMenu === folderId ? null : folderId;
    },
    closeMenu() {
      this.activeMenu = null;
    },
    editFolderName(folder) {
      folder.isEditing = true;
      this.closeMenu();
    },
    async handleCreate(data) {
      try {
        this.folders.push(data);
        this.closeCreateModal();
      } catch (error) {
        console.error("Error al crear el repositorio de información:", error);
      }
    },
    closeCreateModal() {
      this.isCreateModalOpen = false;
    },
    openCreateModal() {
      this.isCreateModalOpen = true;
    },
    openFolder(folder) {
      if (!this.activeMenu && !folder.isEditing && !this.showDeleteModal) {
        this.$router.push({ path: `/training/repository/${folder.id}` });
      }
    },
    async saveFolderName(folder) {
      folder.isEditing = false;
      if (!this.isLoading) {
        this.isLoading = true;
        await this.$store.dispatch('assistant/editKnowledgeBaseName', {
          id: folder.id,
          name: folder.name
        });
        this.isLoading = false;
      }
    },
    confirmDelete(folder) {
      this.folderToDelete = folder;
      this.showDeleteModal = true;
      this.closeMenu();
    },
    cancelDelete() {
      this.showDeleteModal = false;
      this.folderToDelete = null;
    },
    async performDelete() {
      if (this.folderToDelete && !this.isLoading) {
        this.isLoading = true;
        try {
          this.folders = this.folders.filter((f) => f.id !== this.folderToDelete.id);
          await this.$store.dispatch('assistant/deleteKnowledgeBase', this.folderToDelete.id);
        } catch (error) {
          console.error("Error al eliminar el repositorio de información:", error);
        } finally {
          this.isLoading = false;
        }
      }
      this.cancelDelete();
    },
  },
};
</script>

<style scoped>
@media (min-width: 1024px) {
  .knowledge-base-screen {
    height: 100%;
  }
}

.folder-card {
  position: relative;
}

.menu {
  width: 150px;
}

.bg-overlay {
  background-color: rgba(0, 0, 0, 0.5);
}

.folder-card i {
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
  .knowledge-base-screen {
    flex-direction: column;
    margin-bottom: 8vh;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.9;
  }
}

/* Transición suave para el contenido real */
.folder-card {
  transition: all 0.3s ease;
}

.folder-card:not(.animate-pulse):hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

/* Mejorar la animación del skeleton */
.folder-card.animate-pulse {
  min-height: 180px;
  background: linear-gradient(
    90deg,
    rgba(243, 244, 246, 0.8) 0%,
    rgba(243, 244, 246, 1) 50%,
    rgba(243, 244, 246, 0.8) 100%
  );
  background-size: 200% 100%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
