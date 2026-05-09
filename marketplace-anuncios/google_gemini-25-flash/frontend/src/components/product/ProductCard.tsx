import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { IProduct } from '../../types';

interface ProductCardProps {
  product: IProduct;
}

const Card = styled(Link)`
  background-color: var(--white-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease-in-out;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 0.25rem 0.5rem rgba(0, 0, 0, 0.1);
  }
`;

const ProductImage = styled.img`
  width: 100%;
  height: 200px;
  object-fit: cover;
`;

const ProductInfo = styled.div`
  padding: 15px;

  h3 {
    font-size: 1.2rem;
    margin-bottom: 8px;
    color: var(--dark-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  p {
    font-size: 1.1rem;
    font-weight: bold;
    color: var(--primary-color);
    margin-bottom: 8px;
  }

  span {
    font-size: 0.9rem;
    color: var(--gray-600);
  }

  .sold-badge {
    background-color: var(--danger-color);
    color: var(--white-color);
    padding: 4px 8px;
    border-radius: var(--border-radius);
    font-size: 0.8rem;
    font-weight: bold;
    margin-left: 10px;
  }
`;

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <Card to={`/products/${product._id}`}>
      <ProductImage src={product.images[0]} alt={product.title} />
      <ProductInfo>
        <h3>
          {product.title}
          {product.isSold && <span className="sold-badge">VENDIDO</span>}
        </h3>
        <p>R$ {product.price.toFixed(2)}</p>
        <span>{product.category}</span>
      </ProductInfo>
    </Card>
  );
};

export default ProductCard;
