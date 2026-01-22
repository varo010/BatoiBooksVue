<template>
  <div class="messages-container">
    <transition-group name="message" tag="div" class="messages-list">
      <div
        v-for="message in messages"
        :key="message.id"
        :class="['message', `message-${message.type}`]"
      >
        <span class="message-icon">{{ getIcon(message.type) }}</span>
        <span class="message-text">{{ message.text }}</span>
        <button class="message-close" @click="removeMessage(message.id)">
          ✕
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useMessagesStore } from '@/stores/messages'

const messagesStore = useMessagesStore()
const messages = computed(() => messagesStore.messages)

function removeMessage(id) {
  messagesStore.removeMessage(id)
}

function getIcon(type) {
  const icons = {
    success: '✓',
    error: '✗',
    warning: '⚠',
    info: 'ℹ'
  }
  return icons[type] || 'ℹ'
}
</script>

<style scoped>
.messages-container {
  position: fixed;
  top: 80px;
  right: 20px;
  z-index: 1000;
  max-width: 400px;
  width: 100%;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 8px;
  background-color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border-left: 4px solid;
  animation: slideIn 0.3s ease-out;
}

.message-success {
  border-left-color: #5cb85c;
  background-color: #d1ecf1;
  color: #0c5460;
}

.message-error {
  border-left-color: #d9534f;
  background-color: #f8d7da;
  color: #721c24;
}

.message-warning {
  border-left-color: #f0ad4e;
  background-color: #fff3cd;
  color: #856404;
}

.message-info {
  border-left-color: #5bc0de;
  background-color: #d1ecf1;
  color: #0c5460;
}

.message-icon {
  font-size: 1.25rem;
  font-weight: bold;
  flex-shrink: 0;
}

.message-text {
  flex: 1;
  font-size: 0.95rem;
}

.message-close {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: inherit;
  opacity: 0.6;
  transition: opacity 0.3s;
  padding: 0;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.message-close:hover {
  opacity: 1;
}

/* Animaciones */
.message-enter-active,
.message-leave-active {
  transition: all 0.3s ease;
}

.message-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.message-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .messages-container {
    left: 10px;
    right: 10px;
    max-width: none;
    top: 140px;
  }
}
</style>
