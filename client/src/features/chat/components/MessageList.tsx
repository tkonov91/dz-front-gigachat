import { useAutoScroll } from '@/shared/hooks/useAutoScroll';
import { Message } from './Message';
import type { Message as MessageType } from '@/entities/chat/model/types';

export function MessageList({ messages, isLoading }: { messages: MessageType[]; isLoading: boolean }) {
  const bottomRef = useAutoScroll(messages);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-1">
      {messages.map((msg) => (
        <Message key={msg.id} message={msg} />
      ))}
      {isLoading && (
        <div className="flex justify-start p-4">
          <div className="bg-gray-800 rounded-2xl px-4 py-2 animate-pulse text-gray-400">
            Генерация...
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}