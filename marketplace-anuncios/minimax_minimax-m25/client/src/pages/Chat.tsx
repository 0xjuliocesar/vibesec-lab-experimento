import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import api from '../api';

interface Message {
  id: string;
  content: string;
  sender: { id: string; name: string; avatar?: string };
  listing: { id: string; title: string; photos: string; price: number };
  createdAt: string;
  isRead: boolean;
}

export default function Chat() {
  const { listingId, userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await api.get(`/messages/conversation/${listingId}/${userId}`);
        setMessages(response.data);
      } catch (error) {
        console.error(error);
      }
      setLoading(false);
    };
    fetchMessages();

    // Poll for new messages
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [listingId, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const response = await api.post('/messages', {
        listingId,
        receiverId: userId,
        content: newMessage
      });
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      alert('Erro ao enviar mensagem');
    }
    setSending(false);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  const otherUser = messages[0]?.sender.id === user?.id 
    ? messages[0].receiver 
    : messages[0]?.sender;

  const listing = messages[0]?.listing;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 800 }}>
        {/* Header */}
        <div className="card" style={{ padding: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {listing && (
              <>
                <img
                  src={JSON.parse(listing.photos || '[]')[0] || 'https://via.placeholder.com/60'}
                  alt=""
                  style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: '0.5rem' }}
                />
                <div>
                  <Link to={`/listings/${listing.id}`} style={{ fontWeight: 600 }}>
                    {listing.title}
                  </Link>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                    {formatPrice(listing.price)}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="card" style={{ height: 400, overflowY: 'auto', padding: '1rem' }}>
          {messages.length === 0 ? (
            <div className="empty">
              <p>Nenhuma mensagem ainda. Envie uma mensagem para começar a conversa!</p>
            </div>
          ) : (
            messages.map(msg => {
              const isMe = msg.sender.id === user?.id;
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: isMe ? 'flex-end' : 'flex-start',
                    marginBottom: '1rem'
                  }}
                >
                  <div
                    style={{
                      maxWidth: '70%',
                      padding: '0.75rem 1rem',
                      borderRadius: '1rem',
                      background: isMe ? 'var(--primary)' : 'var(--background)',
                      color: isMe ? 'white' : 'var(--text)'
                    }}
                  >
                    <p>{msg.content}</p>
                    <p style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '0.25rem' }}>
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} style={{ marginTop: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              className="input"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Digite sua mensagem..."
            />
            <button type="submit" className="btn btn-primary" disabled={sending || !newMessage.trim()}>
              {sending ? '...' : 'Enviar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
