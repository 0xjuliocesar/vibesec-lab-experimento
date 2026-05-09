import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Ads: React.FC = () => {
  const [ads, setAds] = useState<any[]>([]);
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    fetchAds();
  }, [category, minPrice, maxPrice]);

  const fetchAds = async () => {
    const params = { category, minPrice, maxPrice };
    const res = await axios.get('http://localhost:5000/api/ads', { params });
    setAds(res.data);
  };

  return (
    <div>
      <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" />
      <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min Price" />
      <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max Price" />
      <ul>
        {ads.map(ad => (
          <li key={ad.id}>
            <h3>{ad.title}</h3>
            <p>{ad.description}</p>
            <p>{ad.price}</p>
            <a href={`/ads/${ad.id}`}>View</a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Ads;