import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

interface Conversation {
  listing: {
    id: string;
    title: string;
    photos: string;
    price: number;
  };
  otherUser: {
    id: string;
    name: string;
    avatar?: string;
  };
  lastMessage: {
    id: string;
    content: string;
    createdAt: string;
  };
  unreadCount: number;
}

export default function Messages() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/messages/conversations').then(res => {
      setConversations(res.data);
      setLoading(false);
    });
  }, []);

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    if (days === 1) return 'Ontem';
    if (days < 7) return d.toLocaleDateString('pt-BR', { weekday: 'short' });
    return d.toLocaleDateString('pt-BR');
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Minhas Conversas</h1>

        {conversations.length === 0 ? (
          <div className="empty">
            <h3>Nenhuma conversa ainda</h3>
            <p>Quando você enviar ou receber mensagens, elas aparecerão aqui.</p>
          </div>
        ) : (
          <div className="card">
            {conversations.map((conv, index) => {
              const photos = JSON.parse(conv.listing.photos || '[]');
              const mainPhoto = photos[0] || 'https://via.placeholder.com/60?text=Sem+Foto';
              
              return (
                <Link
                  key={index}
                  to={`/chat/${conv.listing.id}/${conv.otherUser.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem',
                    borderBottom: index < conversations.length - 1 ? '1px solid var(--border)' : 'none',
                    textDecoration: 'none',
                    color: 'inherit'
                  }}
                >
                  <img
                    src={mainPhoto}
                    alt=""
                    style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: '0.5rem' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong>{conv.otherUser.name}</strong>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                        {formatDate(conv.lastMessage.createdAt)}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '0.25rem' }}>
                      {conv.listing.title}
                    </p>
                    <p style={{ fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {conv.lastMessage.content}
                    </p>
                  </div>
                  {conv.unreadCount > 0 && (
                    <span className="badge badge-primary">{conv.unreadCount}</span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
