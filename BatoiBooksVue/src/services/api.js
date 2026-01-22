import axios from 'axios'

// Crear instancia personalizada de axios con configuración base
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    headers: {
        'Content-Type': 'application/json',
    },
})

// Interceptor para añadir token de autenticación (preparado para el futuro)
apiClient.interceptors.request.use(
    (config) => {
        // Aquí se añadirá el token cuando implementemos autenticación
        // const token = localStorage.getItem('token')
        // if (token) {
        //   config.headers.Authorization = `Bearer ${token}`
        // }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Interceptor para manejar errores globalmente
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Aquí podríamos manejar errores globales (401, 403, 500, etc.)
        console.error('API Error:', error)
        return Promise.reject(error)
    }
)

// API para libros
export const booksApi = {
    // Obtener todos los libros
    getAll() {
        return apiClient.get('/books')
    },

    // Obtener un libro por ID
    getById(id) {
        return apiClient.get(`/books/${id}`)
    },

    // Crear nuevo libro
    create(book) {
        return apiClient.post('/books', book)
    },

    // Actualizar libro
    update(id, book) {
        return apiClient.put(`/books/${id}`, book)
    },

    // Eliminar libro
    delete(id) {
        return apiClient.delete(`/books/${id}`)
    },
}

// API para cursos (preparado para uso futuro)
export const coursesApi = {
    getAll() {
        return apiClient.get('/courses')
    },
}

// API para familias (preparado para uso futuro)
export const familiesApi = {
    getAll() {
        return apiClient.get('/families')
    },
}

// API para módulos (preparado para uso futuro)
export const modulesApi = {
    getAll() {
        return apiClient.get('/modules')
    },
}

// Exportar la instancia por si se necesita en algún lugar
export default apiClient
