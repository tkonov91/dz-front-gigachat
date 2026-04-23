import { useState, useRef, type FormEvent } from 'react';
import { useChatStore } from '@/entities/chat/model/store';
import { sendChatRequest } from '@/shared/api/gigaChatApi';
import { useStreamResponse } from '@/shared/hooks/useStreamResponse';
import { v4 as uuidv4 } from 'uuid';
import { ImagePreview } from '@/features/image-upload/components/ImagePreview';

export function InputField({ chatId }: { chatId: string }) {
  const [input, setInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const addMessage = useChatStore((s) => s.addMessage);
  const setIsGenerating = useChatStore((s) => s.setIsGenerating);
  const setAbortController = useChatStore((s) => s.setAbortController);
  const isGenerating = useChatStore((s) => s.isGenerating);
  const abortController = useChatStore((s) => s.abortController);
  const activeChat = useChatStore((s) => s.getActiveChat());
  const { startStream } = useStreamResponse(chatId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() && images.length === 0) return;

    const userMsg = {
      id: uuidv4(),
      role: 'user' as const,
      content: input,
      images: images.length > 0 ? images : undefined,
      timestamp: Date.now(),
    };
    addMessage(chatId, userMsg);
    setInput('');
    setImages([]);

    // Автонейминг, если это первое сообщение
    if (activeChat && activeChat.messages.length === 0 && input.trim()) {
      generateChatTitle(input.trim(), chatId);
    }

    const allMessages = useChatStore.getState().chats.find(c => c.id === chatId)?.messages ?? [];
    setIsGenerating(true);
    const controller = new AbortController();
    setAbortController(controller);

    try {
      const response = await sendChatRequest(allMessages, { signal: controller.signal });
      if (response.stream) {
        await startStream(response.reader);
      } else {
        addMessage(chatId, {
          id: uuidv4(),
          role: 'assistant',
          content: response.content,
          timestamp: Date.now(),
        });
        setIsGenerating(false);
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error(err);
      }
      setIsGenerating(false);
    } finally {
      setAbortController(null);
    }
  };

  const handleStop = () => {
    abortController?.abort();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImages((prev) => [...prev, reader.result as string]);
    };
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-700 p-4 bg-gray-900">
      <ImagePreview images={images} onRemove={(i) => setImages(images.filter((_, idx) => idx !== i))} />
      <div className="flex items-end gap-2">
        <label className="cursor-pointer p-2 text-gray-400 hover:text-white">
          📎
          <input type="file" accept="image/*" onChange={handleImageAdd} className="hidden" />
        </label>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Введите сообщение..."
          rows={1}
          className="flex-1 bg-gray-800 rounded-lg p-3 resize-none outline-none text-white"
          disabled={isGenerating}
        />
        {isGenerating ? (
          <button type="button" onClick={handleStop} className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700">
            Стоп
          </button>
        ) : (
          <button type="submit" className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700">
            ➤
          </button>
        )}
      </div>
    </form>
  );
}

async function generateChatTitle(firstMessage: string, chatId: string) {
  try {
    const { sendChatRequest } = await import('@/shared/api/gigaChatApi');
    const resp = await sendChatRequest(
      [{ role: 'user', content: `Сгенерируй краткое название для чата на тему: "${firstMessage}". Ответь только названием, не более 5 слов.` }],
      { stream: false, maxTokens: 30 }
    );
    if (!('stream' in resp) || !resp.stream) {
      const title = 'content' in resp ? resp.content : 'Новый чат';
      useChatStore.getState().updateChatTitle(chatId, title);
    }
  } catch (e) {
    console.warn('Не удалось сгенерировать название чата', e);
  }
}