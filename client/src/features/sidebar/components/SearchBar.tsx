import { useChatStore } from '@/entities/chat/model/store';

export function SearchBar() {
  const searchQuery = useChatStore((s) => s.searchQuery);
  const setSearchQuery = useChatStore((s) => s.setSearchQuery);

  return (
    <input
      type="text"
      placeholder="Поиск чатов..."
      className="w-full bg-gray-800 rounded-lg p-2 text-sm mb-3 outline-none"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
    />
  );
}