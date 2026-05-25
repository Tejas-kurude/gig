'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { messagesApi, type Conversation } from '@/lib/api';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { toast } from 'sonner';

interface ChatMessage {
  id: string;
  content: string;
  isOwn: boolean;
  time: string;
}

export function MessagesClient() {
  const { loading: authLoading } = useRequireAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [participantName, setParticipantName] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    messagesApi
      .getConversations()
      .then(({ data }) => {
        setConversations(data.conversations);
        if (data.conversations.length > 0) {
          setSelectedId(data.conversations[0].id);
        }
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    messagesApi
      .getMessages(selectedId)
      .then(({ data }) => {
        setParticipantName(data.conversation.participantName);
        setMessages(data.messages);
      })
      .catch((err) => toast.error(err.message));
  }, [selectedId]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedId) return;
    try {
      await messagesApi.send({ conversationId: selectedId, content: newMessage });
      setNewMessage('');
      const { data } = await messagesApi.getMessages(selectedId);
      setMessages(data.messages);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send');
    }
  };

  const unreadCount = conversations.filter((m) => m.unread).length;

  if (authLoading || loading) return <p className="p-8 text-muted-foreground">Loading messages...</p>;

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Messages</h1>
        <p className="text-muted-foreground">
          You have {unreadCount} unread {unreadCount === 1 ? 'message' : 'messages'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="text-lg">Conversations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {conversations.length === 0 ? (
                <p className="text-sm text-muted-foreground">No conversations yet</p>
              ) : (
                conversations.map((msg) => (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedId(msg.id)}
                    className={`w-full p-3 rounded-lg hover:bg-secondary transition-colors text-left border ${
                      selectedId === msg.id ? 'border-primary bg-secondary' : 'border-transparent hover:border-border'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${msg.unread ? 'font-bold' : ''}`}>
                          {msg.sender}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{msg.subject}</p>
                      </div>
                      {msg.unread && (
                        <div className="w-2 h-2 bg-primary rounded-full ml-2 mt-1 flex-shrink-0" />
                      )}
                    </div>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <Card className="h-full flex flex-col min-h-[500px]">
            <CardHeader className="border-b border-border">
              <CardTitle>{participantName || 'Select a conversation'}</CardTitle>
              <CardDescription>Messages</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-6 space-y-4 overflow-y-auto">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`rounded-lg p-3 max-w-xs ${
                      m.isOwn ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                    }`}
                  >
                    <p className="text-sm">{m.content}</p>
                    <p className={`text-xs mt-2 ${m.isOwn ? 'opacity-70' : 'text-muted-foreground'}`}>{m.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
            {selectedId && (
              <div className="border-t border-border p-6">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type your message..."
                    className="flex-1"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  />
                  <Button onClick={handleSend}>Send</Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
