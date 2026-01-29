<template>
  <div class="book-form" :class="{ 'inline-form': inline }">
    <form @submit.prevent="handleSubmit">
      <div class="form-row">
        <div class="form-group">
          <label for="id">Id:</label>
          <input
            type="number"
            id="id"
            v-model.number="form.id"
            placeholder="Auto"
            disabled
          />
        </div>

        <div class="form-group">
          <label for="idModule">Módulo: *</label>
          <select id="idModule" v-model="form.idModule" required>
            <option value="">Selecciona módulo</option>
            <option 
              v-for="module in modules" 
              :key="module.code" 
              :value="module.code"
            >
              {{ module.code }} - {{ module.cliteral }}
            </option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="publisher">Editorial:</label>
          <input
            type="text"
            id="publisher"
            v-model="form.publisher"
            placeholder="Editorial"
          />
        </div>

        <div class="form-group">
          <label for="price">Precio:</label>
          <input
            type="number"
            id="price"
            v-model.number="form.price"
            step="0.01"
            min="0"
            placeholder="0.00"
          />
        </div>

        <div class="form-group">
          <label for="pages">Páginas:</label>
          <input
            type="number"
            id="pages"
            v-model.number="form.pages"
            min="1"
            placeholder="100"
          />
        </div>
      </div>

      <div class="form-group">
        <label>Estado:</label>
        <div class="radio-group">
          <label><input type="radio" v-model="form.status" value="new" /> Nuevo</label>
          <label><input type="radio" v-model="form.status" value="good" /> Bueno</label>
          <label><input type="radio" v-model="form.status" value="bad" /> Malo</label>
          <label><input type="radio" v-model="form.status" value="digital" /> Digital</label>
        </div>
      </div>

      <div class="form-group">
        <label for="comments">Comentarios:</label>
        <textarea
          id="comments"
          v-model="form.comments"
          rows="3"
          placeholder="Comentarios sobre el libro..."
        ></textarea>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn-submit" :disabled="submitting">
          {{ submitting ? 'Guardando...' : (isEditing ? 'Modificar' : 'Añadir') }}
        </button>
        <button type="button" class="btn-reset" @click="resetForm">
          {{ isEditing ? 'Restaurar' : 'Limpiar' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMessagesStore } from '@/stores/messages'
import { useBooksStore } from '@/stores/books'
import axios from 'axios'

defineProps({
  inline: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()
const router = useRouter()
const messagesStore = useMessagesStore()
const booksStore = useBooksStore()

const modules = ref([])

const form = ref({
  id: null,
  idModule: '',
  publisher: '',
  price: 0,
  pages: 0,
  status: 'good',
  comments: '',
  idUser: 1, // Usuario por defecto
  photo: '',
  soldDate: ''
})

const submitting = ref(false)

const isEditing = computed(() => !!route.params.id)

// Cargar módulos al montar el componente
onMounted(async () => {
  try {
    const response = await axios.get('http://localhost:3001/modules')
    modules.value = response.data
    
    // Si hay ID en la ruta, cargar el libro
    if (route.params.id) {
      await loadBook(route.params.id)
    }
  } catch (error) {
    console.error('Error al cargar datos:', error)
    messagesStore.addMessage('Error al cargar datos iniciales', 'error')
  }
})

// Observar cambios en la ruta (por si se navega de editar a añadir)
watch(() => route.params.id, async (newId) => {
  if (newId) {
    await loadBook(newId)
  } else {
    resetForm()
  }
})

async function loadBook(id) {
  try {
    const book = await booksStore.fetchBook(id)
    form.value = { ...book }
  } catch (error) {
    console.error('Error al cargar el libro:', error)
    messagesStore.addMessage('Error al cargar el libro', 'error')
    router.push('/')
  }
}

async function handleSubmit() {
  if (!form.value.idModule) {
    messagesStore.addMessage('Por favor selecciona un módulo', 'warning')
    return
  }

  submitting.value = true
  
  try {
    if (isEditing.value) {
        await booksStore.updateBook({
            ...form.value,
            price: form.value.price.toString()
        })
        messagesStore.addMessage('Libro modificado correctamente', 'success')
    } else {
        await booksStore.createBook({
            ...form.value,
            price: form.value.price.toString()
        })
        messagesStore.addMessage('Libro añadido correctamente', 'success')
    }
    
    router.push('/')
    
  } catch (error) {
    console.error('Error al guardar libro:', error)
    messagesStore.addMessage('Error al guardar el libro. Inténtalo de nuevo.', 'error')
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  if (isEditing.value) {
    // Si estamos editando, recargar el original
    loadBook(route.params.id)
  } else {
    // Si estamos añadiendo, limpiar
    form.value = {
        id: null,
        idModule: '',
        publisher: '',
        price: 0,
        pages: 0,
        status: 'good',
        comments: '',
        idUser: 1,
        photo: '',
        soldDate: ''
    }
  }
}
</script>

<style scoped>
.book-form {
  width: 100%;
}

.inline-form form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: normal;
  color: #333;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.4rem;
  border: 1px solid #ccc;
  border-radius: 2px;
  font-size: 0.9rem;
  font-family: Arial, sans-serif;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #0066cc;
}

.radio-group {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.radio-group label {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: normal;
}

.form-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.btn-submit,
.btn-reset {
  padding: 0.5rem 1.5rem;
  border: 1px solid #333;
  border-radius: 2px;
  font-size: 0.9rem;
  cursor: pointer;
  background-color: white;
  transition: background-color 0.2s;
}

.btn-submit:hover:not(:disabled),
.btn-reset:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style>
