<template>
  <div class="book-form" :class="{ 'inline-form': inline }">
    <form @submit="onSubmit">
      <div class="form-row">
        <div class="form-group">
          <label for="id">Id:</label>
          <input
            type="number"
            id="id"
            v-bind="idAttrs"
            placeholder="Auto"
            disabled
          />
        </div>

        <div class="form-group">
          <label for="idModule">Módulo: *</label>
          <select 
            id="idModule" 
            v-model="idModule"
            v-bind="idModuleAttrs"
            :class="{ 'is-invalid': errors.idModule }"
          >
            <option value="">Selecciona módulo</option>
            <option 
              v-for="module in modules" 
              :key="module.code" 
              :value="module.code"
            >
              {{ module.code }} - {{ module.cliteral }}
            </option>
          </select>
          <span class="error-message" v-if="errors.idModule">{{ errors.idModule }}</span>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="publisher">Editorial:</label>
          <input
            type="text"
            id="publisher"
            v-model="publisher"
            v-bind="publisherAttrs"
            placeholder="Editorial"
            :class="{ 'is-invalid': errors.publisher }"
          />
          <span class="error-message" v-if="errors.publisher">{{ errors.publisher }}</span>
        </div>

        <div class="form-group">
          <label for="price">Precio:</label>
          <input
            type="number"
            id="price"
            v-model.number="price"
            v-bind="priceAttrs"
            step="0.01"
            min="0"
            placeholder="0.00"
            :class="{ 'is-invalid': errors.price }"
          />
          <span class="error-message" v-if="errors.price">{{ errors.price }}</span>
        </div>

        <div class="form-group">
          <label for="pages">Páginas:</label>
          <input
            type="number"
            id="pages"
            v-model.number="pages"
            v-bind="pagesAttrs"
            min="1"
            placeholder="100"
            :class="{ 'is-invalid': errors.pages }"
          />
          <span class="error-message" v-if="errors.pages">{{ errors.pages }}</span>
        </div>
      </div>

      <div class="form-group">
        <label>Estado:</label>
        <div class="radio-group">
          <label><input type="radio" v-model="status" v-bind="statusAttrs" value="new" /> Nuevo</label>
          <label><input type="radio" v-model="status" v-bind="statusAttrs" value="good" /> Bueno</label>
          <label><input type="radio" v-model="status" v-bind="statusAttrs" value="bad" /> Malo</label>
          <label><input type="radio" v-model="status" v-bind="statusAttrs" value="digital" /> Digital</label>
        </div>
        <span class="error-message" v-if="errors.status">{{ errors.status }}</span>
      </div>

      <div class="form-group">
        <label for="comments">Comentarios:</label>
        <textarea
          id="comments"
          v-model="comments"
          v-bind="commentsAttrs"
          rows="3"
          placeholder="Comentarios sobre el libro..."
        ></textarea>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn-submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Guardando...' : (isEditing ? 'Modificar' : 'Añadir') }}
        </button>
        <button type="button" class="btn-reset" @click="handleReset">
          {{ isEditing ? 'Restaurar' : 'Limpiar' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useMessagesStore } from '@/stores/messages'
import { useBooksStore } from '@/stores/books'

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

const modules = computed(() => booksStore.modules)

// Esquema de validación con Yup
const validationSchema = toTypedSchema(
  yup.object({
    idModule: yup.string()
      .required('El módulo es obligatorio')
      .test('check-duplicate', 'Ya tienes un libro registrado para este módulo', function(value) {
        if (!value) return true // Si está vacío, ya saltará el required
        
        const currentUserId = 1 // Usuario hardcoded según lógica original
        
        // Buscamos si existe un libro del mismo usuario con el mismo módulo
        const duplicate = booksStore.books.find(book => 
          book.idUser === currentUserId && 
          book.idModule === value &&
          // Si estamos editando, excluimos el libro actual por ID
          (route.params.id ? book.id != route.params.id : true)
        )
        
        return !duplicate
      }),
    publisher: yup.string().required('La editorial es obligatoria'),
    price: yup.number()
      .required('El precio es obligatorio')
      .typeError('El precio debe ser un número')
      .min(0, 'El precio debe ser mayor o igual a 0'),
    pages: yup.number()
      .required('El número de páginas es obligatorio')
      .typeError('Las páginas deben ser un número')
      .integer('El número de páginas debe ser un entero')
      .min(0, 'El número de páginas debe ser mayor o igual a 0'),
    status: yup.string().required('El estado es obligatorio'),
    comments: yup.string().nullable(),
    // Campos que no validamos pero necesitamos en el modelo
    id: yup.number().nullable(),
    idUser: yup.number().default(1),
    photo: yup.string().nullable(),
    soldDate: yup.string().nullable()
  })
)

// Configuración del formulario con useForm
const { handleSubmit, errors, defineField, handleReset, resetForm, isSubmitting } = useForm({
  validationSchema,
  initialValues: {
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
})

// Definición de campos vinculados
const [idAttrs] = defineField('id')
const [idModule, idModuleAttrs] = defineField('idModule')
const [publisher, publisherAttrs] = defineField('publisher')
const [price, priceAttrs] = defineField('price')
const [pages, pagesAttrs] = defineField('pages')
const [status, statusAttrs] = defineField('status')
const [comments, commentsAttrs] = defineField('comments')



const isEditing = computed(() => !!route.params.id)

// Cargar módulos al montar el componente
onMounted(async () => {
  try {
    await booksStore.fetchModules()
    
    // Si no tenemos los libros cargados, cargarlos para validar duplicados
    if (booksStore.books.length === 0) {
      await booksStore.loadBooks()
    }
    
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
    handleReset()
  }
})

async function loadBook(id) {
  try {
    const book = await booksStore.fetchBook(id)
    // Actualizar los valores del formulario y los valores iniciales
    resetForm({
      values: {
        id: book.id,
        idModule: book.idModule,
        publisher: book.publisher,
        price: parseFloat(book.price),
        pages: parseInt(book.pages),
        status: book.status,
        comments: book.comments || '',
        idUser: book.idUser,
        photo: book.photo,
        soldDate: book.soldDate
      }
    })
  } catch (error) {
    console.error('Error al cargar el libro:', error)
    messagesStore.addMessage('Error al cargar el libro', 'error')
    router.push('/')
  }
}

const onSubmit = handleSubmit(async (values) => {
  try {
    if (isEditing.value) {
      await booksStore.updateBook({
        ...values,
        price: values.price.toString()
      })
      messagesStore.addMessage('Libro modificado correctamente', 'success')
    } else {
      await booksStore.createBook({
        ...values,
        price: values.price.toString()
      })
      messagesStore.addMessage('Libro añadido correctamente', 'success')
    }
    
    router.push('/')
  } catch (error) {
    console.error('Error al guardar libro:', error)
    messagesStore.addMessage('Error al guardar el libro. Inténtalo de nuevo.', 'error')
  }
})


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

.is-invalid {
  border-color: #dc3545 !important;
}

.error-message {
  color: #dc3545;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}
</style>
