import { createRouter, createWebHistory } from 'vue-router'
import BookListView from '../views/BookListView.vue'
import BookFormView from '../views/BookFormView.vue'
import CartView from '../views/CartView.vue'
import AboutView from '../views/AboutView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: BookListView
    },
    {
      path: '/add',
      name: 'add-book',
      component: BookListView
    },
    {
      path: '/nuevo',
      redirect: '/add'
    },
    {
      path: '/edit/:id',
      name: 'edit-book',
      component: BookListView
    },
    {
      path: '/cart',
      name: 'cart',
      component: CartView
    },
    {
      path: '/about',
      name: 'about',
      component: BookListView
    }
  ]
})

export default router
