import type { Metadata } from 'next';
import ChatArea from './component/chatarea';

export const metadata: Metadata = {
    title: 'AI Assistant   SellerFlow',
    description: 'Your intelligent business assistant powered by AI.'
};

export default function AIAssistantPage() {
    return (
        <div className="flex h-full min-h-0  flex-col overflow-hidden ">
            <ChatArea />
        </div>
    );
}
