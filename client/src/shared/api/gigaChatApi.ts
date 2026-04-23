import type { Message } from '@/entities/chat/model/types';

interface ChatRequestOptions {
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  stream?: boolean;
  signal?: AbortSignal;
}

export async function sendChatRequest(
  messages: Message[],
  options: ChatRequestOptions = {}
): Promise<{ stream: true; reader: ReadableStreamDefaultReader<Uint8Array> } | { stream: false; content: string }> {
  const { temperature = 1, topP = 0.9, maxTokens = 2048, stream = true, signal } = options;

  // Преобразуем Message в формат API (учитываем изображения)
  const apiMessages = messages.map((m) => {
    if (m.images?.length) {
      const content: any[] = [{ type: 'text', text: m.content }];
      m.images.forEach((img) => content.push({ type: 'image_url', image_url: { url: img } }));
      return { role: m.role, content };
    }
    return { role: m.role, content: m.content };
  });

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'GigaChat',
      messages: apiMessages,
      temperature,
      top_p: topP,
      max_tokens: maxTokens,
      stream,
    }),
    signal,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Ошибка запроса');
  }

  if (stream) {
    return { stream: true, reader: res.body!.getReader() };
  } else {
    const data = await res.json();
    const content = data.choices[0]?.message?.content ?? '';
    return { stream: false, content };
  }
}