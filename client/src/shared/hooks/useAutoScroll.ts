import { useEffect, useRef } from 'react';
import type { Message } from '@/entities/chat/model/types';

export function useAutoScroll(messages: Message[]) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return bottomRef;
}