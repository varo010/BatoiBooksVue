import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { booksApi, modulesApi } from '@/services/api'

export const useBooksStore = defineStore('books', () => {
    // Estado
    const books = ref([])
    const cart = ref([]) // [{book, quantity}]
    const modules = ref([])
    const loading = ref(false)
    const error = ref(null)

    // Getters
    const cartTotal = computed(() => {
        return cart.value.reduce((total, item) => total + item.quantity, 0)
    })

    const cartPrice = computed(() => {
        return cart.value.reduce((total, item) => {
            const price = parseFloat(item.book.price) || 0
            return total + (price * item.quantity)
        }, 0)
    })

    const totalBooks = computed(() => books.value.length)

    const totalPrice = computed(() => {
        return books.value.reduce((total, book) => {
            const price = parseFloat(book.price) || 0
            return total + price
        }, 0)
    })

    function getModuleName(code) {
        const module = modules.value.find(m => m.code === code)
        return module ? `${module.code} - ${module.cliteral}` : `Módulo ${code}`
    }

    // Actions
    async function loadBooks() {
        loading.value = true
        error.value = null
        try {
            const response = await booksApi.getAll()
            books.value = response.data
        } catch (err) {
            error.value = 'Error al cargar los libros'
            console.error('Error loading books:', err)
        } finally {
            loading.value = false
        }
    }

    async function fetchModules() {
        if (modules.value.length > 0) return // Cache: si ya tenemos módulos, no pedir de nuevo

        try {
            const response = await modulesApi.getAll()
            modules.value = response.data
        } catch (err) {
            console.error('Error fetching modules:', err)
            // No bloqueamos la app si fallan los módulos, pero podríamos notificar
        }
    }

    async function deleteBook(id) {
        try {
            await booksApi.delete(id)
            // Eliminar del estado local
            const index = books.value.findIndex(book => book.id === id)
            if (index !== -1) {
                books.value.splice(index, 1)
            }
            return true
        } catch (err) {
            console.error('Error deleting book:', err)
            throw err
        }
    }

    async function createBook(book) {
        try {
            const response = await booksApi.create(book)
            // Añadir al estado local
            books.value.push(response.data)
            return response.data
        } catch (err) {
            console.error('Error creating book:', err)
            throw err
        }
    }

    async function fetchBook(id) {
        // loading.value = true // Avoid triggering global loading state which unmounts parent view
        error.value = null
        try {
            const response = await booksApi.getById(id)
            return response.data
        } catch (err) {
            error.value = 'Error al cargar el libro'
            console.error('Error fetching book:', err)
            throw err
        } finally {
            // loading.value = false
        }
    }

    async function updateBook(book) {
        try {
            const response = await booksApi.update(book.id, book)
            // Actualizar en el estado local
            const index = books.value.findIndex(b => b.id === book.id)
            if (index !== -1) {
                books.value[index] = response.data
            }
            return response.data
        } catch (err) {
            console.error('Error updating book:', err)
            throw err
        }
    }

    function addToCart(book) {
        const existingItem = cart.value.find(item => item.book.id === book.id)

        if (existingItem) {
            existingItem.quantity++
        } else {
            cart.value.push({ book, quantity: 1 })
        }
    }

    function removeFromCart(bookId) {
        const index = cart.value.findIndex(item => item.book.id === bookId)
        if (index !== -1) {
            cart.value.splice(index, 1)
        }
    }

    function clearCart() {
        cart.value = []
    }

    function updateQuantity(bookId, quantity) {
        const item = cart.value.find(item => item.book.id === bookId)
        if (item) {
            if (quantity <= 0) {
                removeFromCart(bookId)
            } else {
                item.quantity = quantity
            }
        }
    }

    return {
        // State
        books,
        cart,
        modules,
        loading,
        error,
        // Getters
        cartTotal,
        cartPrice,
        totalBooks,
        totalPrice,
        getModuleName,
        // Actions
        loadBooks,
        fetchModules,
        deleteBook,
        createBook,
        addToCart,
        removeFromCart,
        clearCart,
        updateQuantity,
        fetchBook,
        updateBook
    }
})
