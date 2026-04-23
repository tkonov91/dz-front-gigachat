import { useState } from 'react';

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      className={`text-xs text-gray-400 hover:text-white transition ${className || ''}`}
      title="Копировать ответ"
    >
      {copied ? '✓' : '📋'}
    </button>
  );
}