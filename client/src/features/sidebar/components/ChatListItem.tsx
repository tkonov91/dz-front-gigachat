import { useState } from 'react';
import type { Chat } from '@/entities/chat/model/types';
import { useChatStore } from '@/entities/chat/model/store';

export function ChatListItem({ chat }: { chat: Chat }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(chat.title);
  const activeChatId = useChatStore((s) => s.activeChatId);
  const setActiveChat = useChatStore((s) => s.setActiveChat);
  const deleteChat = useChatStore((s) => s.deleteChat);
  const updateTitle = useChatStore((s) => s.updateChatTitle);

  const isActive = chat.id === activeChatId;

  const handleDelete = () => {
    if (window.confirm('Удалить чат?')) deleteChat(chat.id);
  };

  const handleTitleSave = () => {
    updateTitle(chat.id, title);
    setEditing(false);
  };

  return (
    <div
      className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
        isActive ? 'bg-gray-700' : 'hover:bg-gray-800'
      }`}
      onClick={() => setActiveChat(chat.id)}
    >
      {editing ? (
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleSave}
          onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
          className="flex-1 bg-gray-700 rounded px-1 text-sm"
          autoFocus
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <span className="flex-1 truncate text-sm">{chat.title}</span>
      )}
      {!editing && (
        <div className="flex gap-1 text-xs">
          <button onClick={(e) => { e.stopPropagation(); setEditing(true); }}>✏️</button>
          <button onClick={(e) => { e.stopPropagation(); handleDelete(); }}>🗑️</button>
        </div>
      )}
    </div>
  );
}