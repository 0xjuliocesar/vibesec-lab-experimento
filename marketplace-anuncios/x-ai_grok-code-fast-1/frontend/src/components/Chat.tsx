import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';

const socket = io('http://localhost:5000');

const Chat: React.FC = () => {
  const { adId } = useParams();
  const [messages, setMessages] = useState<any[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    socket.emit('joinRoom', adId);
    const fetchMessages = async () => {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/chat/${adId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);
    };
    fetchMessages();

    socket.on('receiveMessage', (data) => {
      setMessages(prev => [...prev, data]);
    });
  }, [adId]);

  const sendMessage = () => {
    socket.emit('sendMessage', { room: adId, content: message, senderId: 1 }); // Adjust senderId
    setMessage('');
  };

  return (
    <div>
      <ul>
        {messages.map(msg => (
          <li key={msg.id}>{msg.content}</li>
        ))}
      </ul>
      <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
};

export default Chat;