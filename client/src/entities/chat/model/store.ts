import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Chat, Message } from './types';

interface ChatState {
  chats: Chat[];
  activeChatId: string | null;
  isGenerating: boolean;
  abortController: AbortController | null;
  searchQuery: string;

  // Действия
  addChat: (initialMessage?: string) => string;
  deleteChat: (id: string) => void;
  updateChatTitle: (id: string, title: string) => void;
  setActiveChat: (id: string) => void;
  addMessage: (chatId: string, message: Message) => void;
  appendTokenToLastMessage: (chatId: string, token: string) => void;
  setIsGenerating: (val: boolean) => void;
  setAbortController: (controller: AbortController | null) => void;
  setSearchQuery: (q: string) => void;
  getActiveChat: () => Chat | undefined;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      chats: [],
      activeChatId: null,
      isGenerating: false,
      abortController: null,
      searchQuery: '',

      addChat: (initialMessage) => {
        const id = uuidv4();
        const newChat: Chat = {
          id,
          title: initialMessage ? initialMessage.slice(0, 30) : 'Новый чат',
          messages: [],
          createdAt: Date.now(),
        };
        set({ chats: [...get().chats, newChat], activeChatId: id });
        return id;
      },

      deleteChat: (id) => {
        const filtered = get().chats.filter((c) => c.id !== id);
        const newActive = get().activeChatId === id ? (filtered[0]?.id ?? null) : get().activeChatId;
        set({ chats: filtered, activeChatId: newActive });
      },

      updateChatTitle: (id, title) =>
        set({
          chats: get().chats.map((c) => (c.id === id ? { ...c, title } : c)),
        }),

      setActiveChat: (id) => set({ activeChatId: id }),

      addMessage: (chatId, message) =>
        set({
          chats: get().chats.map((c) =>
            c.id === chatId ? { ...c, messages: [...c.messages, message] } : c
          ),
        }),

      appendTokenToLastMessage: (chatId, token) =>
        set({
          chats: get().chats.map((c) => {
            if (c.id !== chatId) return c;
            const messages = [...c.messages];
            const last = messages[messages.length - 1];
            if (last && last.role === 'assistant' && !last.id) {
              // Если это стриминговое сообщение без id, доклеиваем токен
              last.content += token;
            } else {
              // Иначе создаём новое сообщение-заглушку
              messages.push({
                id: '',
                role: 'assistant',
                content: token,
                timestamp: Date.now(),
              });
            }
            return { ...c, messages };
          }),
        }),

      setIsGenerating: (val) => set({ isGenerating: val }),
      setAbortController: (controller) => set({ abortController: controller }),
      setSearchQuery: (q) => set({ searchQuery: q }),
      getActiveChat: () => {
        const { chats, activeChatId } = get();
        return chats.find((c) => c.id === activeChatId);
      },
    }),
    { name: 'gigachat-storage' }
  )
);