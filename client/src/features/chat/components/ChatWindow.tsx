import { useChatStore } from '@/entities/chat/model/store';
import { MessageList } from './MessageList';
import { InputField } from './InputField';

export function ChatWindow() {
  const activeChatId = useChatStore((s) => s.activeChatId);
  const chats = useChatStore((s) => s.chats);
  const isGenerating = useChatStore((s) => s.isGenerating);
  const activeChat = chats.find((c) => c.id === activeChatId);

  if (!activeChat) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        Выберите или создайте чат
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-full max-w-3xl mx-auto">
      <div className="border-b border-gray-700 p-3 font-semibold">{activeChat.title}</div>
      <MessageList messages={activeChat.messages} isLoading={isGenerating} />
      <InputField chatId={activeChat.id} />
    </div>
  );
}