import { useChatStore } from '@/entities/chat/model/store';
import { SearchBar } from './SearchBar';
import { ChatListItem } from './ChatListItem';

export function Sidebar() {
  const chats = useChatStore((s) => s.chats);
  const searchQuery = useChatStore((s) => s.searchQuery);
  const addChat = useChatStore((s) => s.addChat);

  // Фильтрация по названию и содержимому
  const filteredChats = chats.filter((chat) => {
    if (!searchQuery) return true;
    const lower = searchQuery.toLowerCase();
    if (chat.title.toLowerCase().includes(lower)) return true;
    return chat.messages.some((msg) => msg.content.toLowerCase().includes(lower));
  });

  return (
    <div className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col h-screen p-3">
      <button
        onClick={() => addChat()}
        className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg p-2 mb-4 text-sm"
      >
        + Новый чат
      </button>
      <SearchBar />
      <div className="flex-1 overflow-y-auto space-y-1">
        {filteredChats.map((chat) => (
          <ChatListItem key={chat.id} chat={chat} />
        ))}
      </div>
    </div>
  );
}