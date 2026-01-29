<template>
  <div class="book-item">
    <div class="book-header">
      <h3>Libro {{ book.id }}</h3>
    </div>
    
    <div class="book-body">
      <p class="book-module"><strong>{{ getModuleName(book.idModule) }}</strong></p>
      <p class="book-publisher">{{ book.publisher }}</p>
      <p class="book-pages">{{ book.pages }} páginas</p>
      <p class="book-status">Estado: {{ getStatusLabel(book.status) }}</p>
      <p class="book-sold">{{ getSoldDate(book.soldDate) }}</p>
      <p v-if="book.comments" class="book-comments">{{ book.comments }}</p>
      
      <p class="book-price"><strong>{{ book.price }} €</strong></p>
      
      <div class="book-actions">
        <router-link :to="{ name: 'edit-book', params: { id: book.id }}" class="btn-icon" title="Editar">✏️</router-link>
        <button class="btn-icon" title="Borrar" @click="handleDelete">🗑️</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useBooksStore } from '@/stores/books'
import { useMessagesStore } from '@/stores/messages'

const props = defineProps({
  book: {
    type: Object,
    required: true
  }
})

const booksStore = useBooksStore()
const messagesStore = useMessagesStore()

function getModuleName(idModule) {
  // Mapeo de algunos módulos (puedes expandir esto)
  const modules = {
    '0612': 'Hacking ético (1)',
    '0376': 'Incidentes de ciberseguridad (6)',
    '0380': 'Bastionado (8)'
  }
  return modules[idModule] || `Módulo ${idModule}`
}

function getStatusLabel(status) {
  const labels = {
    'good': 'good',
    'new': 'new',
    'bad': 'poor'
  }
  return labels[status] || status
}

function getSoldDate(soldDate) {
  if (soldDate && soldDate !== '') {
    return `Vendido al ${formatDate(soldDate)}`
  }
  return 'No vendido aún'
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '/')
}



async function handleDelete() {
  const bookInfo = `ID: ${props.book.id} - ${getModuleName(props.book.idModule)}`
  
  if (confirm(`¿Está seguro de que desea borrar el libro?\n\n${bookInfo}`)) {
    try {
      await booksStore.deleteBook(props.book.id)
      messagesStore.addMessage('Libro eliminado correctamente', 'success')
    } catch (error) {
      messagesStore.addMessage('Error al eliminar el libro', 'error')
    }
  }
}
</script>

<style scoped>
.book-item {
  background: #FFB6C1;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
}

.book-header h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1rem;
  font-weight: bold;
  color: #333;
}

.book-body {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.book-body p {
  margin: 0;
  font-size: 0.9rem;
  color: #333;
  line-height: 1.4;
}

.book-module {
  font-size: 0.95rem;
}

.book-publisher,
.book-pages,
.book-status,
.book-sold,
.book-comments {
  font-size: 0.85rem;
}

.book-price {
  font-size: 1rem;
  margin-top: 0.5rem;
}

.book-actions {
  display: flex;
  gap: 0.25rem;
  margin-top: 0.75rem;
}

.btn-icon {
  flex: 1;
  padding: 0.25rem;
  border: 1px solid #333;
  border-radius: 2px;
  background: transparent;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: inherit;
}

.btn-icon:hover {
  background-color: rgba(0, 0, 0, 0.1);
}
</style>
