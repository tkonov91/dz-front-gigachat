import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import type { Message as MessageType } from '@/entities/chat/model/types';
import { CopyButton } from './CopyButton';

interface Props {
  message: MessageType;
}

export function Message({ message }: Props) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 p-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 whitespace-pre-wrap ${
          isUser ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-100'
        }`}
      >
        {message.images?.map((src, i) => (
          <img key={i} src={src} className="max-w-full rounded mb-2" alt="attached" />
        ))}
        {isUser ? (
          <p>{message.content}</p>
        ) : (
          <div className="prose prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  return !inline ? (
                    <div className="relative">
                      <pre className="bg-gray-900 p-3 rounded overflow-x-auto">
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </pre>
                      <CopyButton text={String(children)} className="absolute top-2 right-2" />
                    </div>
                  ) : (
                    <code className="bg-gray-700 px-1 rounded" {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}
        {!isUser && message.id && <CopyButton text={message.content} />}
      </div>
    </div>
  );
}