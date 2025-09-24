<template>
  <div class="modern-chat-container d-flex flex-column bg-light vh-100">
    <!-- Interface de chat principale -->
    <div class="chat-interface d-flex flex-column mx-auto w-100 h-100" style="max-width: 800px;">

      <!-- Header fixé -->
      <div
        class="chat-header border-bottom p-3 bg-white shadow-sm d-flex justify-content-between align-items-center flex-shrink-0">
        <h5 class="mb-0">Assistant IA</h5>
        <select v-model="languageValue" class="form-select form-select-sm w-auto">
          <option v-for="(language, index) in languages" :key="index" :value="language.code">
            {{ language.name }}
          </option>
        </select>
      </div>

      <!-- Zone scrollable des messages -->
      <div class="messages-container flex-grow-1 overflow-auto p-4" ref="messagesContainer">
        <!-- Message de bienvenue -->
        <div v-if="chatMessages.length === 0" class="text-muted text-center my-5">
          Bonjour 👋 Je suis votre assistant IA.<br>Posez-moi une question pour commencer !
        </div>

        <!-- Messages -->
        <div v-for="(msg, index) in chatMessages" :key="index" class="mb-3 d-flex"
          :class="msg.isUser ? 'justify-content-end' : 'justify-content-start'">
          <div :class="[
            'p-3 rounded-3 position-relative',
            msg.isUser ? 'bg-primary text-white' : 'bg-white shadow-sm'
          ]" style="max-width: 75%; white-space: pre-wrap;" v-html="msg.content"></div>

          <!-- Actions seulement pour les réponses IA -->
          <div v-if="!msg.isUser" class="d-flex align-items-center gap-2 ms-2 text-muted">
            <button class="btn btn-sm btn-light" @click="copyToClipboard(msg.content)" title="Copier">
              📋
            </button>
            <button class="btn btn-sm btn-light" @click="likeMessage(index)" title="Like">
              👍
            </button>
            <button class="btn btn-sm btn-light" @click="dislikeMessage(index)" title="Dislike">
              👎
            </button>
            <button class="btn btn-sm btn-light" @click="retryMessage(index)" title="Re-essayer">
              🔄
            </button>
          </div>
        </div>


        <!-- Typing indicator -->
        <div v-if="isTyping" class="d-flex mb-3 justify-content-start">
          <div class="p-3 bg-white rounded-3 shadow-sm d-flex gap-2">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
        </div>
      </div>

      <!-- Zone de saisie fixée en bas -->
      <div class="chat-input border-top bg-white p-3 flex-shrink-0">
        <div class="input-group">
          <textarea v-model="message" class="form-control" rows="1" placeholder="Écrivez votre message..."
            @keydown.enter.prevent="handleEnterKey"></textarea>
          <button class="btn btn-primary" :disabled="!message.trim() || isTyping" @click="sendMessage">
            ➤
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ChatService from '@/services/ChatService';

export default {
  name: 'ModernChatInterface',
  data() {
    return {
      languageValue: 'fr',
      languages: [
        { code: 'fr', name: 'Français' },
        { code: 'en', name: 'English' },
        { code: 'yo', name: 'Yoruba' },
      ],
      message: '',
      chatMessages: [],
      isTyping: false,
    };
  },
  methods: {
    async sendMessage() {
      if (!this.message.trim()) return;

      this.chatMessages.push({ content: this.message, isUser: true });
      const userMessage = this.message;
      this.message = '';
      this.scrollToBottom();

      this.isTyping = true;
      try {
        const formData = new FormData();
        formData.append('question', userMessage);
        formData.append('lang', this.languageValue);

        const response = await ChatService.store(formData);

        this.chatMessages.push({ content: response.data.answer, isUser: false });
      } catch {
        this.chatMessages.push({
          content: '⚠️ Le chatbot est momentanément indisponible.',
          isUser: false
        });
      }
      this.isTyping = false;
      this.scrollToBottom();
    },
    handleEnterKey(event) {
      if (!event.shiftKey) this.sendMessage();
    },
    scrollToBottom() {
      this.$nextTick(() => {
        const container = this.$refs.messagesContainer;
        if (container) container.scrollTop = container.scrollHeight;
      });
    },

    copyToClipboard(text) {
      navigator.clipboard.writeText(text);
    },
    likeMessage(index) {
      console.log("Message liké:", this.chatMessages[index]);
    },
    dislikeMessage(index) {
      console.log("Message disliké:", this.chatMessages[index]);
    },
    retryMessage(index) {
      console.log("Retry sur:", this.chatMessages[index]);
      this.message = this.chatMessages[index].content;
    }
  }
};
</script>

<style scoped>
/* Typing indicator façon ChatGPT */
.dot {
  width: 6px;
  height: 6px;
  background: #6c757d;
  border-radius: 50%;
  display: inline-block;
  animation: blink 1.4s infinite both;
}

.dot:nth-child(2) {
  animation-delay: 0.2s;
}

.dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes blink {

  0%,
  80%,
  100% {
    opacity: 0.2;
  }

  40% {
    opacity: 1;
  }
}
</style>
