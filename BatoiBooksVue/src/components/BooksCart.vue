<template>
  <div class="cart-page">
    <div class="cart-container">
      <h1>🛒 Carrito de Compra</h1>

      <div v-if="cart.length === 0" class="empty-cart">
        <p>Tu carrito está vacío</p>
        <router-link to="/" class="btn-primary">Ir a la tienda</router-link>
      </div>

      <div v-else class="cart-content">
        <div class="cart-items">
          <div v-for="item in cart" :key="item.book.id" class="cart-item">
            <div class="item-image">
              <img
                :src="getBookImage(item.book)"
                :alt="booksStore.getModuleName(item.book.idModule)"
                @error="handleImageError"
              />
            </div>

            <div class="item-details">
              <h3>{{ booksStore.getModuleName(item.book.idModule) }}</h3>
              <p class="item-publisher">{{ item.book.publisher }}</p>
              <p class="item-price-unit">{{ formatPrice(item.book.price) }}€ / unidad</p>
            </div>

            <div class="item-quantity">
              <button
                class="btn-qty"
                @click="decreaseQuantity(item.book.id, item.quantity)"
                :disabled="item.quantity <= 1"
              >
                −
              </button>
              <span class="quantity">{{ item.quantity }}</span>
              <button
                class="btn-qty"
                @click="increaseQuantity(item.book.id, item.quantity)"
              >
                +
              </button>
            </div>

            <div class="item-subtotal">
              <p class="subtotal-label">Subtotal:</p>
              <p class="subtotal-price">{{ formatPrice(getSubtotal(item)) }}€</p>
            </div>

            <button
              class="btn-remove"
              @click="removeItem(item.book.id, booksStore.getModuleName(item.book.idModule))"
              title="Eliminar"
            >
              🗑️
            </button>
          </div>
        </div>

        <div class="cart-summary">
          <div class="summary-row">
            <span>Total de items:</span>
            <span class="summary-value">{{ cartTotal }}</span>
          </div>
          
          <div class="summary-row summary-total">
            <span>Total a pagar:</span>
            <span class="summary-price">{{ formatPrice(cartPrice) }}€</span>
          </div>

          <button class="btn-checkout">
            💳 Proceder al Pago
          </button>
          
          <button class="btn-clear" @click="clearCart">
            🗑️ Vaciar Carrito
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useBooksStore } from '@/stores/books'
import { useMessagesStore } from '@/stores/messages'

const booksStore = useBooksStore()
const messagesStore = useMessagesStore()

const cart = computed(() => booksStore.cart)
const cartTotal = computed(() => booksStore.cartTotal)
const cartPrice = computed(() => booksStore.cartPrice)

function formatPrice(price) {
  const numPrice = parseFloat(price) || 0
  return numPrice.toFixed(2)
}

function getSubtotal(item) {
  const price = parseFloat(item.book.price) || 0
  return price * item.quantity
}

function getBookImage(book) {
  return book.isbn ? `/img/${book.isbn}.jpeg` : 'https://via.placeholder.com/100x140?text=Sin+Portada'
}

function handleImageError(event) {
  event.target.src = 'https://via.placeholder.com/100x140?text=Sin+Portada'
}

function increaseQuantity(bookId, currentQuantity) {
  booksStore.updateQuantity(bookId, currentQuantity + 1)
}

function decreaseQuantity(bookId, currentQuantity) {
  if (currentQuantity > 1) {
    booksStore.updateQuantity(bookId, currentQuantity - 1)
  }
}

function removeItem(bookId, bookTitle) {
  booksStore.removeFromCart(bookId)
  messagesStore.addMessage(`"${bookTitle}" eliminado del carrito`, 'info')
}

function clearCart() {
  if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
    booksStore.clearCart()
    messagesStore.addMessage('Carrito vaciado', 'info')
  }
}
</script>

<style scoped>
.cart-page {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.cart-container h1 {
  color: #333;
  margin-bottom: 2rem;
  text-align: center;
}

.empty-cart {
  text-align: center;
  padding: 4rem 2rem;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.empty-cart p {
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

.cart-content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cart-item {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  display: grid;
  grid-template-columns: 80px 1fr auto auto auto;
  gap: 1rem;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.item-image {
  width: 80px;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
  background-color: #f5f5f5;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-details h3 {
  font-size: 1rem;
  color: #333;
  margin: 0 0 0.25rem 0;
}

.item-publisher {
  color: #666;
  font-size: 0.85rem;
  margin: 0 0 0.25rem 0;
}

.item-price-unit {
  color: #667eea;
  font-weight: 600;
  margin: 0;
  font-size: 0.9rem;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #f5f5f5;
  border-radius: 6px;
  padding: 0.25rem;
}

.btn-qty {
  width: 30px;
  height: 30px;
  border: none;
  background-color: #667eea;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.btn-qty:hover:not(:disabled) {
  background-color: #5568d3;
}

.btn-qty:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.quantity {
  font-weight: 600;
  min-width: 30px;
  text-align: center;
}

.item-subtotal {
  text-align: right;
}

.subtotal-label {
  font-size: 0.8rem;
  color: #666;
  margin: 0 0 0.25rem 0;
}

.subtotal-price {
  font-size: 1.1rem;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.btn-remove {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.3s, transform 0.3s;
}

.btn-remove:hover {
  opacity: 1;
  transform: scale(1.2);
}

.cart-summary {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 100px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #eee;
}

.summary-row:last-of-type {
  border-bottom: none;
}

.summary-total {
  font-size: 1.25rem;
  font-weight: bold;
  color: #333;
  padding: 1rem 0;
  border-top: 2px solid #667eea;
  margin-top: 0.5rem;
}

.summary-price {
  color: #667eea;
  font-size: 1.5rem;
}

.btn-checkout,
.btn-clear {
  width: 100%;
  padding: 0.875rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.btn-checkout {
  background-color: #2ecc71;
  color: white;
}

.btn-checkout:hover {
  background-color: #27ae60;
  transform: translateY(-2px);
}

.btn-clear {
  background-color: #e74c3c;
  color: white;
}

.btn-clear:hover {
  background-color: #c0392b;
}

@media (max-width: 768px) {
  .cart-content {
    grid-template-columns: 1fr;
  }

  .cart-item {
    grid-template-columns: 60px 1fr;
    gap: 0.75rem;
  }

  .item-quantity {
    grid-column: 1 / -1;
    justify-content: center;
  }

  .item-subtotal {
    grid-column: 1 / -1;
    text-align: center;
  }

  .btn-remove {
    position: absolute;
    top: 1rem;
    right: 1rem;
  }

  .cart-summary {
    position: static;
  }
}
</style>
