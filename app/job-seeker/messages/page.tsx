import { MessagesClient } from '@/components/messages/messages-client';

export const metadata = {
  title: 'Messages - GigConnect',
  description: 'Your GigConnect messages',
};

export default function MessagesPage() {
  return <MessagesClient />;
}
