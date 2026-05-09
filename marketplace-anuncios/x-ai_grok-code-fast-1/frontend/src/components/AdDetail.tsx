import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const AdDetail: React.FC = () => {
  const { id } = useParams();
  const [ad, setAd] = useState<any>({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchAd = async () => {
      const res = await axios.get(`http://localhost:5000/api/ads/${id}`);
      setAd(res.data);
    };
    fetchAd();
  }, [id]);

  const handleMessage = async () => {
    const token = localStorage.getItem('token');
    await axios.post(`http://localhost:5000/api/chat/${id}`, { content: message, receiverId: ad.userId }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert('Message sent');
  };

  return (
    <div>
      <h1>{ad.title}</h1>
      <p>{ad.description}</p>
      <p>{ad.price}</p>
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Send message" />
      <button onClick={handleMessage}>Send</button>
      <a href={`/chat/${id}`}>Chat</a>
    </div>
  );
};

export default AdDetail;