import { useCallback } from 'react';
import { useChatStore } from '@/entities/chat/model/store';

export function useStreamResponse(chatId: string) {
  const appendToken = useChatStore((s) => s.appendTokenToLastMessage);
  const setIsGenerating = useChatStore((s) => s.setIsGenerating);

  const startStream = useCallback(
    async (reader: ReadableStreamDefaultReader<Uint8Array>) => {
      const decoder = new TextDecoder();
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ')) {
              const data = trimmed.slice(6);
              if (data === '[DONE]') return;
              try {
                const parsed = JSON.parse(data);
                const token = parsed.choices?.[0]?.delta?.content;
                if (token) appendToken(chatId, token);
              } catch {
                // невалидный JSON – пропускаем
              }
            }
          }
        }
      } finally {
        setIsGenerating(false);
      }
    },
    [chatId, appendToken, setIsGenerating]
  );

  return { startStream };
}