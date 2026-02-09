<template>
  <div class="books-list-page">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Cargando libros...</p>
    </div>

    <div v-else-if="error" class="error-message">
      <p>{{ error }}</p>
      <button @click="loadBooks" class="btn-retry">Reintentar</button>
    </div>

    <div v-else-if="books.length === 0" class="empty-state">
      <p>📭 No hay libros disponibles en el catálogo.</p>
      <router-link to="/nuevo" class="btn-primary">Añadir primer libro</router-link>
    </div>

    <div v-else>
      <div class="books-grid">
        <BookItem
          v-for="book in books"
          :key="book.id"
          :book="book"
        />
      </div>

      <div class="books-totals">
        <p>
          <strong>Total de libros:</strong> {{ totalBooks }} | 
          <strong>Importe total:</strong> {{ formatPrice(totalPrice) }}€
        </p>
      </div>
    </div>

    <!-- Sección Añadir/Editar (FUERA del v-if/else de loading) -->
    <div id="add-book" class="add-book-section">
      <h2>{{ route.params.id ? 'Editar Libro' : 'Añadir Libro' }}</h2>
      <BookForm :inline="true" />
    </div>

    <!-- Sección Acerca de (FUERA del v-if/else de loading) -->
    <div id="about" class="about-section">
      <h2>Acerca de</h2>
      <AppAbout />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useBooksStore } from '@/stores/books'
import BookItem from './BookItem.vue'
import BookForm from './BookForm.vue'
import AppAbout from './AppAbout.vue'

const booksStore = useBooksStore()
const route = useRoute()

const books = computed(() => booksStore.books)
const loading = computed(() => booksStore.loading)
const error = computed(() => booksStore.error)
const totalBooks = computed(() => booksStore.totalBooks)
const totalPrice = computed(() => booksStore.totalPrice)

onMounted(() => {
  loadBooks()
  handleScroll(route.path)
})

watch(() => route.path, (newPath) => {
  handleScroll(newPath)
})

function handleScroll(path) {
  let elementId = ''
  if (path.includes('/new') || path.includes('/add')) {
    elementId = 'add-book'
  } else if (path.includes('/about')) {
    elementId = 'about'
  } else if (path.includes('/edit/')) {
    elementId = 'add-book'
  } else if (path === '/') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  if (elementId) {
    // Small delay to ensure rendering
    setTimeout(() => {
      const el = document.getElementById(elementId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 100)
  }
}

function loadBooks() {
  booksStore.loadBooks()
  booksStore.fetchModules()
}

function formatPrice(price) {
  const numPrice = parseFloat(price) || 0
  return numPrice.toFixed(2)
}
</script>

<style scoped>
.books-list-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.loading {
  text-align: center;
  padding: 4rem 0;
}

.spinner {
  width: 50px;
  height: 50px;
  margin: 0 auto 1rem;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-message {
  text-align: center;
  padding: 4rem 2rem;
  background-color: #fadbd8;
  border-radius: 8px;
  margin: 2rem 0;
}

.error-message p {
  color: #c0392b;
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.btn-retry {
  padding: 0.75rem 2rem;
  background-color: #e74c3c;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-retry:hover {
  background-color: #c0392b;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background-color: #f8f9fa;
  border-radius: 8px;
  margin: 2rem 0;
}

.empty-state p {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 1.5rem;
}

.btn-primary {
  display: inline-block;
  padding: 0.75rem 2rem;
  background-color: #667eea;
  color: white;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background-color: #5568d3;
  transform: translateY(-2px);
}

.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 2rem;
}

.books-totals {
  margin-top: 2rem;
  padding: 1rem;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: left;
}

.books-totals p {
  font-size: 1rem;
  color: #333;
  margin: 0;
}

.books-totals strong {
  color: #333;
  font-weight: 600;
}

@media (max-width: 768px) {
  .page-header h1 {
    font-size: 2rem;
  }

  .books-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1.5rem;
  }
}

@media (max-width: 480px) {
  .books-grid {
    grid-template-columns: 1fr;
  }
}

.add-book-section,
.about-section {
  margin-top: 3rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.add-book-section h2,
.about-section h2 {
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  color: #333;
}
</style>
