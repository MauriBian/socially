<template>
  <div class="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
    <!-- Barra de búsqueda -->
    <div class="sticky top-0 bg-white p-2 border-b border-gray-100">
      <input
        type="text"
        v-model="searchTerm"
        class="w-full px-3 py-2 border rounded-md text-sm"
        placeholder="Buscar categoría..."
      />
    </div>

    <!-- Estados de carga y vacío con mejor diseño -->
    <div v-if="loading" class="p-6 text-center text-gray-500">
      <i class="bx bx-loader-alt bx-spin text-2xl mb-2"></i>
      <p class="text-sm">Cargando categorías...</p>
    </div>

    <div v-else-if="categories.length === 0" class="p-6 text-center text-gray-500">
      <i class="bx bx-search-alt text-2xl mb-2"></i>
      <p class="text-sm">No se encontraron categorías</p>
    </div>

    <!-- Lista de categorías mejorada -->
    <div v-else class="divide-y divide-gray-100">
      <div
        v-for="category in categories"
        :key="category.id"
        class="category-item"
        @click="selectCategory(category)"
      >
        <!-- Parent category -->
        <div 
          class="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between"
          :class="{'bg-gray-50': category.children?.length}"
        >
          <div class="flex items-center space-x-2">
            <i 
              v-if="category.children?.length" 
              class="bx text-gray-400"
              :class="category.isExpanded ? 'bx-chevron-down' : 'bx-chevron-right'"
            ></i>
            <span class="text-sm text-gray-700">{{ category.name }}</span>
          </div>
          
          <!-- Selection indicator -->
          <i 
            v-if="category.id === selectedCategoryId" 
            class="bx bx-check text-green-500"
          ></i>
        </div>

        <!-- Child categories -->
        <div 
          v-if="category.children?.length && category.isExpanded"
          class="ml-4 border-l border-gray-200"
        >
          <div
            v-for="child in category.children"
            :key="child.id"
            class="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between"
            @click.stop="selectCategory(child)"
          >
            <span class="text-sm text-gray-700">{{ child.name }}</span>
            <i 
              v-if="child.id === selectedCategoryId" 
              class="bx bx-check text-green-500"
            ></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Recently used categories -->
    <div v-if="recentCategories.length" class="border-t border-gray-200 py-1">
      <div class="px-4 py-1">
        <span class="text-xs font-medium text-gray-500">Categorías recientes</span>
      </div>
      <div
        v-for="category in recentCategories"
        :key="category.id"
        class="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between"
        @click="selectCategory(category)"
      >
        <div class="flex items-center space-x-2">
          <i class="bx bx-history text-gray-400"></i>
          <span class="text-sm text-gray-700">{{ category.name }}</span>
        </div>
        <i 
          v-if="category.id === selectedCategoryId" 
          class="bx bx-check text-green-500"
        ></i>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CategoryDropdown',
  props: {
    categories: {
      type: Array,
      required: true
    },
    loading: {
      type: Boolean,
      default: false
    },
    selectedCategoryId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      recentCategories: [],
      maxRecentCategories: 5,
      searchTerm: ''
    }
  },
  created() {
    // Cargar categorías recientes del localStorage
    this.loadRecentCategories();
  },
  methods: {
    selectCategory(category) {
      this.$emit('select', category);
      this.addToRecentCategories(category);
    },
    loadRecentCategories() {
      try {
        const saved = localStorage.getItem('recentCategories');
        if (saved) {
          this.recentCategories = JSON.parse(saved);
        }
      } catch (error) {
        console.error('Error loading recent categories:', error);
      }
    },
    addToRecentCategories(category) {
      try {
        // Crear una copia simple de la categoría
        const categoryToSave = {
          id: category.id,
          name: category.name
        };

        // Remover si ya existe
        this.recentCategories = this.recentCategories.filter(c => c.id !== category.id);

        // Agregar al inicio
        this.recentCategories.unshift(categoryToSave);

        // Mantener solo las últimas N categorías
        this.recentCategories = this.recentCategories.slice(0, this.maxRecentCategories);

        // Guardar en localStorage
        localStorage.setItem('recentCategories', JSON.stringify(this.recentCategories));
      } catch (error) {
        console.error('Error saving recent categories:', error);
      }
    },
    toggleExpand(category) {
      if (category.children?.length) {
        this.$set(category, 'isExpanded', !category.isExpanded);
      }
    }
  }
}
</script>

<style scoped>
.category-item:not(:last-child) {
  border-bottom: 1px solid #f3f4f6;
}

/* Scrollbar styles */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style> 