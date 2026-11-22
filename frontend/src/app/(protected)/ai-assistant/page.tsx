import type { Metadata } from 'next';
import ChatArea from './component/chatarea';

export const metadata: Metadata = {
  title: 'AI Assistant — SellerFlow',
  description: 'Your intelligent business assistant powered by AI.',
};


export default function AIAssistantPage() {
  return (
    <div className='w-full h-full '>
      <ChatArea />
    </div>
  );
}
