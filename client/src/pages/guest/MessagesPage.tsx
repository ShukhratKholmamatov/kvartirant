import { useEffect, useState, useRef } from 'react';
import { MessageSquare, Send, User, ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { cn, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversation, setActiveConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch conversations
  useEffect(() => {
    api.get('/chat/conversations')
      .then((res) => setConversations(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoadingConversations(false));
  }, []);

  // Fetch messages when conversation selected
  useEffect(() => {
    if (!activeConversation) return;

    setLoadingMessages(true);
    api.get(`/chat/conversations/${activeConversation.id}`)
      .then((res) => {
        setMessages(res.data.data?.messages || res.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoadingMessages(false));
  }, [activeConversation?.id]);

  // Poll for new messages every 10 seconds
  useEffect(() => {
    if (!activeConversation) return;

    pollRef.current = setInterval(() => {
      api.get(`/chat/conversations/${activeConversation.id}`)
        .then((res) => {
          setMessages(res.data.data?.messages || res.data.data || []);
        })
        .catch(() => {});
    }, 10000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [activeConversation?.id]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectConversation = (conv: any) => {
    setActiveConversation(conv);
    setShowSidebar(false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversation) return;

    setSending(true);
    try {
      const { data } = await api.post(`/chat/conversations/${activeConversation.id}/messages`, {
        content: newMessage.trim(),
      });
      setMessages((prev) => [...prev, data.data]);
      setNewMessage('');
    } catch {
      // ignore
    } finally {
      setSending(false);
    }
  };

  const getOtherParticipant = (conv: any) => {
    if (conv.participants) {
      return conv.participants.find((p: any) => p.id !== user?.id) || conv.participants[0];
    }
    if (conv.otherUser) return conv.otherUser;
    return null;
  };

  if (loadingConversations) return <LoadingSpinner />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>

      <div className="bg-white rounded-xl border border-border overflow-hidden" style={{ height: '70vh' }}>
        <div className="flex h-full">
          {/* Sidebar - Conversations */}
          <div
            className={cn(
              'w-full md:w-80 border-r border-border flex-shrink-0 flex flex-col',
              !showSidebar && 'hidden md:flex'
            )}
          >
            <div className="p-4 border-b border-border">
              <h2 className="font-semibold text-sm">Conversations</h2>
            </div>

            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-6 text-center">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No conversations yet</p>
                </div>
              ) : (
                conversations.map((conv: any) => {
                  const other = getOtherParticipant(conv);
                  const isActive = activeConversation?.id === conv.id;
                  return (
                    <button
                      key={conv.id}
                      onClick={() => selectConversation(conv)}
                      className={cn(
                        'w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors border-b border-border',
                        isActive && 'bg-primary/5'
                      )}
                    >
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {other ? `${other.firstName} ${other.lastName}` : 'Unknown'}
                        </p>
                        {conv.lastMessage && (
                          <p className="text-xs text-muted-foreground truncate">
                            {conv.lastMessage.content || conv.lastMessage}
                          </p>
                        )}
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center flex-shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div
            className={cn(
              'flex-1 flex flex-col',
              showSidebar && 'hidden md:flex'
            )}
          >
            {!activeConversation ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">Select a conversation to start messaging</p>
                </div>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <button
                    onClick={() => setShowSidebar(true)}
                    className="md:hidden"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    {(() => {
                      const other = getOtherParticipant(activeConversation);
                      return (
                        <p className="font-medium text-sm">
                          {other ? `${other.firstName} ${other.lastName}` : 'Unknown'}
                        </p>
                      );
                    })()}
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {loadingMessages ? (
                    <LoadingSpinner />
                  ) : messages.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No messages yet. Say hello!</p>
                    </div>
                  ) : (
                    messages.map((msg: any, i: number) => {
                      const isMe = msg.senderId === user?.id || msg.sender?.id === user?.id;
                      return (
                        <div
                          key={msg.id || i}
                          className={cn('flex', isMe ? 'justify-end' : 'justify-start')}
                        >
                          <div
                            className={cn(
                              'max-w-[70%] px-4 py-2 rounded-2xl text-sm',
                              isMe
                                ? 'bg-primary text-primary-foreground rounded-br-md'
                                : 'bg-gray-100 text-foreground rounded-bl-md'
                            )}
                          >
                            <p>{msg.content}</p>
                            <p className={cn(
                              'text-[10px] mt-1',
                              isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'
                            )}>
                              {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Send Message */}
                <form
                  onSubmit={handleSend}
                  className="p-4 border-t border-border flex gap-2"
                >
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-input rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || sending}
                    className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
