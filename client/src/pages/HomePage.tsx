import { Sidebar } from '@/features/sidebar/components/Sidebar';
import { ChatWindow } from '@/features/chat/components/ChatWindow';

export default function HomePage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <ChatWindow />
    </div>
  );
}