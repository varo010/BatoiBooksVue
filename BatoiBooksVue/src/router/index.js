import { createRouter, createWebHistory } from 'vue-router'
import BooksList from '@/components/BooksList.vue'
import BookForm from '@/components/BookForm.vue'
import BooksCart from '@/components/BooksCart.vue'
import AppAbout from '@/components/AppAbout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: BooksList
    },
    {
      path: '/carrito',
      name: 'cart',
      component: BooksCart
    }
  ],
})

export default router
