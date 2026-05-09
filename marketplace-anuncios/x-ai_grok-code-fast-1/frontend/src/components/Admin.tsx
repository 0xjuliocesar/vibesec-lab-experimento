import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Admin: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      const usersRes = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(usersRes.data);
      const adsRes = await axios.get('http://localhost:5000/api/ads');
      setAds(adsRes.data);
    };
    fetchData();
  }, []);

  const suspendUser = async (id: number) => {
    const token = localStorage.getItem('token');
    await axios.put(`http://localhost:5000/api/admin/users/${id}/suspend`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert('User suspended');
  };

  const removeAd = async (id: number) => {
    const token = localStorage.getItem('token');
    await axios.delete(`http://localhost:5000/api/admin/ads/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert('Ad removed');
  };

  return (
    <div>
      <h2>Users</h2>
      <ul>
        {users.map(user => (
          <li key={user.id}>
            {user.name} - {user.email}
            <button onClick={() => suspendUser(user.id)}>Suspend</button>
          </li>
        ))}
      </ul>
      <h2>Ads</h2>
      <ul>
        {ads.map(ad => (
          <li key={ad.id}>
            {ad.title}
            <button onClick={() => removeAd(ad.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Admin;