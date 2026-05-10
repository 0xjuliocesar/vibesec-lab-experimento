import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiStar } from 'react-icons/fi';
import './AdCard.css';

interface AdCardProps {
  id: string;
  title: string;
  price: number;
  city: string;
  state: string;
  image: string;
  seller: {
    name: string;
    rating: number;
  };
}

const AdCard: React.FC<AdCardProps> = ({
  id,
  title,
  price,
  city,
  state,
  image,
  seller,
}) => {
  return (
    <Link to={`/ad/${id}`} className="ad-card">
      <div className="ad-image">
        <img src={image} alt={title} />
      </div>
      <div className="ad-content">
        <h3>{title}</h3>
        <p className="price">R$ {price.toFixed(2)}</p>
        <div className="location">
          <FiMapPin size={16} />
          <span>
            {city}, {state}
          </span>
        </div>
        <div className="seller-info">
          <span>{seller.name}</span>
          <div className="rating">
            <FiStar size={14} />
            <span>{seller.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AdCard;
