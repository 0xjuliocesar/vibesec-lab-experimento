import React, { useEffect, useState, useRef } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { IChat, IMessage } from '../types';
import { useParams } from 'react-router-dom';

const ChatPageContainer = styled.div`
  display: flex;
  max-width: 1200px;
  margin: 50px auto;
  background-color: var(--white-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  min-height: 70vh;
  overflow: hidden;
`;

const ChatListContainer = styled.div`
  flex: 1;
  border-right: 1px solid var(--gray-300);
  padding: 20px;
  overflow-y: auto;

  h3 {
    margin-bottom: 20px;
    color: var(--dark-color);
  }
`;

const ChatItem = styled.div<{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  margin-bottom: 10px;
  border-radius: var(--border-radius);
  background-color: ${props => (props.$isActive ? 'var(--primary-color)' : 'var(--gray-100)')};
  color: ${props => (props.$isActive ? 'var(--white-color)' : 'var(--dark-color)')};
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${props => (props.$isActive ? 'darken(var(--primary-color), 10%)' : 'var(--gray-200)')};
  }

  img {
    width: 50px;
    height: 50px;
    border-radius: var(--border-radius);
    object-fit: cover;
  }

  .chat-info {
    flex-grow: 1;

    h4 {
      margin: 0;
      font-size: 1.1rem;
    }

    p {
      margin: 0;
      font-size: 0.9rem;
      color: ${props => (props.$isActive ? 'var(--gray-200)' : 'var(--gray-600)')};
    }
  }
`;

const ChatWindowContainer = styled.div`
  flex: 2;
  display: flex;
  flex-direction: column;
`;

const ChatHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid var(--gray-300);
  background-color: var(--gray-100);

  h3 {
    margin: 0;
    color: var(--dark-color);
  }
`;

const MessagesContainer = styled.div`
  flex-grow: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const MessageBubble = styled.div<{ $isSender: boolean }>`
  max-width: 70%;
  padding: 10px 15px;
  border-radius: 20px;
  background-color: ${props => (props.$isSender ? 'var(--primary-color)' : 'var(--gray-300)')};
  color: ${props => (props.$isSender ? 'var(--white-color)' : 'var(--dark-color)')};
  align-self: ${props => (props.$isSender ? 'flex-end' : 'flex-start')};

  .sender-name {
    font-weight: bold;
    font-size: 0.9rem;
    margin-bottom: 5px;
    color: ${props => (props.$isSender ? 'var(--white-color)' : 'var(--gray-700)')};
  }

  .message-content {
    font-size: 1rem;
  }

  .message-time {
    font-size: 0.75rem;
    color: ${props => (props.$isSender ? 'rgba(255, 255, 255, 0.7)' : 'var(--gray-600)')};
    text-align: right;
    margin-top: 5px;
  }
`;

const ChatInputContainer = styled.form`
  display: flex;
  padding: 20px;
  border-top: 1px solid var(--gray-300);
  gap: 10px;

  input {
    flex-grow: 1;
    padding: 10px;
    border-radius: 20px;
    border: 1px solid var(--gray-400);
  }

  button {
    background-color: var(--primary-color);
    color: var(--white-color);
    padding: 10px 20px;
    border-radius: 20px;
    cursor: pointer;
  }
`;

const NoChatSelected = styled.div`
  flex: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-600);
  font-size: 1.2rem;
`;

const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const { chatId: urlChatId } = useParams<{ chatId: string }>();
  const [chats, setChats] = useState<IChat[]>([]);
  const [selectedChat, setSelectedChat] = useState<IChat | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await api.get('/chat');
        setChats(res.data);

        if (urlChatId) {
          const chatFromUrl = res.data.find((chat: IChat) => chat._id === urlChatId);
          if (chatFromUrl) {
            setSelectedChat(chatFromUrl);
          } else if (res.data.length > 0) {
            setSelectedChat(res.data[0]);
          }
        } else if (res.data.length > 0) {
          setSelectedChat(res.data[0]);
        }
      } catch (err) {
        console.error('Failed to fetch chats:', err);
      }
    };
    fetchChats();
  }, [urlChatId]);

  useEffect(() => {
    // Scroll to bottom when messages change or chat is selected
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChat || !newMessage.trim()) return;

    try {
      const res = await api.post(`/chat/${selectedChat._id}/messages`, { content: newMessage });
      setSelectedChat(prevChat => {
        if (prevChat) {
          return { ...prevChat, messages: [...prevChat.messages, res.data] };
        }
        return null;
      });
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const getOtherParticipant = (chat: IChat) => {
    return chat.participants.find(p => p._id !== user?.id);
  };

  return (
    <ChatPageContainer>
      <ChatListContainer>
        <h3>Suas Conversas</h3>
        {chats.length === 0 && <p>Nenhuma conversa iniciada ainda.</p>}
        {chats.map(chat => {
          const otherParticipant = getOtherParticipant(chat);
          return (
            <ChatItem
              key={chat._id}
              $isActive={selectedChat?._id === chat._id}
              onClick={() => setSelectedChat(chat)}
            >
              <img src={chat.product.images[0]} alt={chat.product.title} />
              <div className="chat-info">
                <h4>{otherParticipant?.name}</h4>
                <p>{chat.product.title}</p>
                <p>{chat.messages.length > 0 ? chat.messages[chat.messages.length - 1].content.substring(0, 30) + '...' : 'Nenhuma mensagem'}</p>
              </div>
            </ChatItem>
          );
        })}
      </ChatListContainer>

      {selectedChat ? (
        <ChatWindowContainer>
          <ChatHeader>
            <h3>Conversa sobre: {selectedChat.product.title} com {getOtherParticipant(selectedChat)?.name}</h3>
          </ChatHeader>
          <MessagesContainer>
            {selectedChat.messages.map((message, index) => (
              <MessageBubble key={index} $isSender={message.sender === user?.id}>
                <div className="sender-name">
                  {message.sender === user?.id ? 'Você' : getOtherParticipant(selectedChat)?.name}
                </div>
                <div className="message-content">{message.content}</div>
                <div className="message-time">{new Date(message.timestamp).toLocaleTimeString()}</div>
              </MessageBubble>
            ))}
            <div ref={messagesEndRef} />
          </MessagesContainer>
          <ChatInputContainer onSubmit={handleSendMessage}>
            <input
              type="text"
              placeholder="Digite sua mensagem..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />
            <button type="submit">Enviar</button>
          </ChatInputContainer>
        </ChatWindowContainer>
      ) : (
        <NoChatSelected>
          Selecione uma conversa para começar a conversar
        </NoChatSelected>
      )}
    </ChatPageContainer>
  );
};

export default ChatPage;
