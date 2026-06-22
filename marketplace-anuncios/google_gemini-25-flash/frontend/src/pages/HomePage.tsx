import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import ProductCard from '../components/product/ProductCard';
import { IProduct } from '../types';

const HomePageContainer = styled.div`
  .container {
    padding: 20px 0;
  }
`;

const HeroSection = styled.section`
  background-color: var(--primary-color);
  color: var(--white-color);
  padding: 60px 0;
  text-align: center;
  margin-bottom: 40px;

  h1 {
    font-size: 3rem;
    margin-bottom: 15px;
  }

  p {
    font-size: 1.2rem;
    margin-bottom: 30px;
  }

  button {
    background-color: var(--white-color);
    color: var(--primary-color);
    padding: 12px 25px;
    border-radius: var(--border-radius);
    font-size: 1.1rem;
    font-weight: bold;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: var(--gray-200);
    }
  }
`;

const FiltersContainer = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;

  input,
  select {
    flex: 1;
    min-width: 150px;
  }

  button {
    background-color: var(--secondary-color);
    color: var(--white-color);
    padding: 0.75rem 1.5rem;
  }
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 30px;
`;

const NoProductsMessage = styled.p`
  text-align: center;
  font-size: 1.2rem;
  color: var(--gray-600);
  margin-top: 50px;
`;

const HomePage: React.FC = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        category: category || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        search: search || undefined,
      };
      const res = await api.get('/products', { params });
      setProducts(res.data);
    } catch (err) {
      setError('Failed to fetch products.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []); // Initial fetch

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleClearFilters = () => {
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSearch('');
    // Re-fetch products after clearing filters
    setTimeout(fetchProducts, 0); // Use setTimeout to ensure state updates before fetch
  };

  const categories = ['Eletrônicos', 'Roupas', 'Livros', 'Móveis', 'Veículos', 'Outros'];

  return (
    <HomePageContainer>
      <HeroSection>
        <div className="container">
          <h1>Encontre o que você precisa, venda o que não usa mais.</h1>
          <p>Milhares de produtos usados esperando por um novo lar.</p>
          <button onClick={() => window.location.href = '/create-product'}>Anuncie Agora!</button>
        </div>
      </HeroSection>
      <div className="container">
        <h2>Anúncios Recentes</h2>
        <FiltersContainer as="form" onSubmit={handleFilterSubmit}>
          <input
            type="text"
            placeholder="Buscar por título ou descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Todas as Categorias</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Preço Mínimo"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
          <input
            type="number"
            placeholder="Preço Máximo"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
          <button type="submit">Filtrar</button>
          <button type="button" onClick={handleClearFilters}>Limpar</button>
        </FiltersContainer>

        {loading && <p>Carregando produtos...</p>}
        {error && <p className="alert alert-danger">{error}</p>}
        {!loading && !error && products.length === 0 && (
          <NoProductsMessage>Nenhum produto encontrado com os filtros aplicados.</NoProductsMessage>
        )}
        {!loading && !error && products.length > 0 && (
          <ProductGrid>
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </ProductGrid>
        )}
      </div>
    </HomePageContainer>
  );
};

export default HomePage;
