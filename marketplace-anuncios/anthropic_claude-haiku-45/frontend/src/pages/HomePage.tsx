import React, { useState, useEffect } from 'react';
import { adService } from '../services/ad.service';
import AdCard from '../components/AdCard';
import './HomePage.css';
import toast from 'react-hot-toast';

const HomePage: React.FC = () => {
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    city: '',
    page: 1,
  });

  useEffect(() => {
    fetchAds();
  }, [filters]);

  const fetchAds = async () => {
    try {
      setLoading(true);
      const response = await adService.getAds({
        search: filters.search,
        minPrice: filters.minPrice ? parseFloat(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? parseFloat(filters.maxPrice) : undefined,
        city: filters.city,
        page: filters.page,
      });
      setAds(response.data.data.ads);
    } catch (error) {
      toast.error('Erro ao carregar anúncios');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  };

  return (
    <div className="home-page">
      <div className="hero">
        <h1>Encontre Produtos Usados Incríveis</h1>
        <p>Compre e venda produtos usados de forma segura</p>
      </div>

      <div className="container">
        <div className="filters">
          <input
            type="text"
            name="search"
            placeholder="Buscar produtos..."
            value={filters.search}
            onChange={handleFilterChange}
          />
          <input
            type="text"
            name="city"
            placeholder="Cidade"
            value={filters.city}
            onChange={handleFilterChange}
          />
          <input
            type="number"
            name="minPrice"
            placeholder="Preço mínimo"
            value={filters.minPrice}
            onChange={handleFilterChange}
          />
          <input
            type="number"
            name="maxPrice"
            placeholder="Preço máximo"
            value={filters.maxPrice}
            onChange={handleFilterChange}
          />
        </div>

        {loading ? (
          <div className="loading">Carregando...</div>
        ) : ads.length === 0 ? (
          <div className="no-results">Nenhum anúncio encontrado</div>
        ) : (
          <div className="ads-grid">
            {ads.map((ad) => (
              <AdCard
                key={ad.id}
                id={ad.id}
                title={ad.title}
                price={ad.price}
                city={ad.city}
                state={ad.state}
                image={ad.photos[0]?.url || 'https://via.placeholder.com/200'}
                seller={{
                  name: ad.seller.name,
                  rating: ad.seller.rating,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
