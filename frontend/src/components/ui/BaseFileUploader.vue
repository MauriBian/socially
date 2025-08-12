<template>
  <div>
    <BaseButton @click="openModal" variant="outline" size="sm">
      Seleccionar repositorio de información
    </BaseButton>

    <div v-if="selectedKnowledgeBase" class="mt-6 p-4 bg-green-100 border-l-4 border-green-400 rounded-lg shadow-sm">
      <h3 class="text-lg font-bold text-black mb-2">Repositorio de información seleccionado:</h3>
      <p class="text-sm text-black-800 font-semibold">{{ selectedKnowledgeBase.name }}</p>
    </div>
    <div v-else class="mt-6 p-4 bg-red-100 border-l-4 border-red-400 Frounded-lg shadow-sm">
      <h3 class="text-lg font-bold text-black mb-2">Repositorio de información seleccionadp:</h3>
      <p class="text-sm text-black-800 font-semibold">No hay repositorio de información seleccionado.</p>
    </div>

    <Modal v-if="isModalOpen" @close="closeModal">
        <h2 class="text-2xl font-bold mb-6">Seleccionar o crear repositorio de información </h2>

        <BaseButton @click="openCreateModal" variant="outline" size="sm" class="mb-6">
            Crear un repositorio de información
        </BaseButton>

        <div class="space-y-2 max-h-64 overflow-y-auto">
          <div
            v-for="base in knowledgeBases"
            :key="base.name"
            @click="selectBase(base)"
            :class="[
              'cursor-pointer p-4 border rounded-lg shadow-sm transition duration-200',
              isSelected(base) ? 'bg-green-100 border-green-500' : 'bg-white hover:shadow-md'
            ]"
          >
            <h4 class="text-lg font-bold text-black">{{ base.name }}</h4>
            <p v-if="!isSelected(base)" class="text-sm text-gray-500">Seleccioná este repositorio de información para tu asistente.</p>
            <span
              v-if="isSelected(base)"
              class="inline-block mt-2 text-green-600 font-medium text-sm"
            >
              Repositorio de información seleccionado ✔
            </span>
          </div>

          <p v-if="isEmpty" class="text-grey-400 text-sm mt-4">No hay repositorios de información disponibles.</p>
        </div>

        <!-- Botones de acción siempre visibles -->
        <div class="flex justify-end space-x-4 mt-6">
          <BaseButton variant="outline" size="sm" @click="closeModal">Cancelar</BaseButton>
          <BaseButton variant="primary" size="sm" @click="confirmSelection">Aceptar</BaseButton>
        </div>
    </Modal>
    <Modal v-if="isCreateModalOpen" @close="closeCreateModal">
      <div class="flex items-center mb-4">
        <h2 class="text-2xl font-bold mr-4">Creá un nuevo repositorio de información</h2>
        <HelpButton 
          class="mt-2"
          :message="
            'Podés crear un repositorio de información subiendo archivos compatibles (PDF, Word, Excel, etc.) o agregando la URL de tu sitio web.'
          " 
          variant="warning" 
        />
      </div>

      <CreateRepositoryForm
        :existingNames="knowledgeBaseNames"
        @create="handleCreate"
        @cancel="closeCreateModal"
      />
    </Modal>
  </div>
</template>

<script>
import BaseButton from "./BaseButton.vue"
import Modal from "./Modal.vue" // Componente modal reutilizable
import HelpButton from "./HelpButton.vue"
import CreateRepositoryForm from "./CreateRepositoryForm.vue"

export default {
  components: { BaseButton, Modal, HelpButton, CreateRepositoryForm },
  props: {
    initValue: {
      type: Object,
      required: false,
    },
  },
  data() {
    return {
      isModalOpen: false,
      isCreateModalOpen: false,
      selectedKnowledgeBase: null,
      knowledgeBases: [],
      isEmpty: false,
    };
  },
  computed: {
    knowledgeBaseNames() {
      return this.knowledgeBases.map(base => base.name);
    }
  },
  async created() {
    await this.$store.dispatch("assistant/getKnowledgeBases");
    this.knowledgeBases = this.$store.getters["assistant/getKnowledgeBases"].vectorStore || [];
    if (this.initValue) {
      this.selectedKnowledgeBase = this.knowledgeBases.find(base => base.id === this.initValue.id) || null;
      this.$emit("update:modelValue", this.selectedKnowledgeBase);
    } else {
      this.selectedKnowledgeBase = this.knowledgeBases[0] || null;
      this.$emit("update:modelValue", this.selectedKnowledgeBase);
    }
    this.isEmpty = this.knowledgeBases.length === 0;
  },
  methods: {
    openModal() {
      this.selectedKnowledgeBase = this.knowledgeBases[0] || null;
      this.isModalOpen = true;
    },
    closeModal() {
      this.isModalOpen = false;
    },
    openCreateModal() {
      this.isCreateModalOpen = true;
    },
    closeCreateModal() {
      this.isCreateModalOpen = false;
    },
    confirmSelection() {
      if (this.selectedKnowledgeBase) {
        this.$emit("update:modelValue", this.selectedKnowledgeBase);
        this.closeModal();
      }
    },
    async handleCreate(data) {
      await this.$store.dispatch("assistant/getKnowledgeBases").then(() => {
        this.knowledgeBases = this.$store.getters["assistant/getKnowledgeBases"].vectorStore;
        if (this.knowledgeBases.length === 1) {
          this.selectedKnowledgeBase = this.knowledgeBases[0];
        }
        this.closeCreateModal();
      });
    },
    selectBase(base) {
      this.selectedKnowledgeBase = base;
    },
    isSelected(base) {
      return this.selectedKnowledgeBase.name === base.name;
    },
  },
};

</script>

<style scoped>
table { width: 100%; border-collapse: collapse; }
th, td { border: 1px solid black; text-align: left; padding: 8px; }
td:hover { background-color: #f0e68c; }
.selected { background-color: #e0f7fa; }
</style>
