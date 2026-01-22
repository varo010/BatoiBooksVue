import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useMessagesStore = defineStore('messages', () => {
    const messages = ref([])
    let nextId = 1

    function addMessage(text, type = 'info') {
        const id = nextId++
        messages.value.push({
            id,
            text,
            type // 'success', 'error', 'info', 'warning'
        })

        // Auto-eliminar mensaje después de 5 segundos
        setTimeout(() => {
            removeMessage(id)
        }, 5000)

        return id
    }

    function removeMessage(id) {
        const index = messages.value.findIndex(msg => msg.id === id)
        if (index !== -1) {
            messages.value.splice(index, 1)
        }
    }

    function clearMessages() {
        messages.value = []
    }

    return {
        messages,
        addMessage,
        removeMessage,
        clearMessages
    }
})
