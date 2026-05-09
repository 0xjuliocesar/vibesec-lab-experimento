import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';
import { IProduct } from '../types';

const FormContainer = styled.div`
  max-width: 700px;
  margin: 50px auto;
  padding: 30px;
  background-color: var(--white-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);

  h2 {
    text-align: center;
    margin-bottom: 30px;
    color: var(--dark-color);
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  label {
    font-weight: bold;
    margin-bottom: 5px;
  }

  input[type='text'],
  input[type='number'],
  textarea,
  select {
    padding: 12px;
    border: 1px solid var(--gray-400);
    border-radius: var(--border-radius);
    font-size: 1rem;
  }

  input[type='file'] {
    border: none;
    padding: 0;
  }

  .image-preview-container {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 10px;
  }

  .image-preview-item {
    position: relative;
    width: 100px;
    height: 100px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: var(--border-radius);
    }

    button {
      position: absolute;
      top: -5px;
      right: -5px;
      background-color: var(--danger-color);
      color: var(--white-color);
      border-radius: 50%;
      width: 25px;
      height: 25px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      padding: 0;
      line-height: 1;
      border: 1px solid var(--white-color);
    }
  }

  button[type='submit'] {
    background-color: var(--primary-color);
    color: var(--white-color);
    padding: 12px;
    border-radius: var(--border-radius);
    font-size: 1.1rem;
    font-weight: bold;
    cursor: pointer;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: darken(var(--primary-color), 10%);
    }
  }

  .alert {
    margin-top: 20px;
  }
`;

const EditProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<FileList | null>(null);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const categories = ['Eletrônicos', 'Roupas', 'Livros', 'Móveis', 'Veículos', 'Outros'];

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        const product: IProduct = res.data;
        setTitle(product.title);
        setDescription(product.description);
        setPrice(product.price);
        setCategory(product.category);
        setExistingImages(product.images);
      } catch (err: any) {
        setMessage({ type: 'danger', text: err.response?.data?.message || 'Falha ao carregar produto.' });
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      if (existingImages.length + selectedFiles.length > 5) {
        setMessage({ type: 'danger', text: `Você pode ter no máximo 5 fotos. Atualmente você tem ${existingImages.length} fotos existentes.` });
        e.target.value = '';
        setNewImages(null);
        setNewImagePreviews([]);
        return;
      }
      setNewImages(e.target.files);
      const previews = selectedFiles.map(file => URL.createObjectURL(file));
      setNewImagePreviews(previews);
    }
  };

  const handleRemoveExistingImage = (imageToRemove: string) => {
    setExistingImages(prev => prev.filter(img => img !== imageToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (existingImages.length + (newImages ? newImages.length : 0) === 0) {
      setMessage({ type: 'danger', text: 'Por favor, selecione pelo menos uma imagem.' });
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('price', price.toString());
    formData.append('category', category);
    formData.append('existingImages', JSON.stringify(existingImages));

    if (newImages) {
      for (let i = 0; i < newImages.length; i++) {
        formData.append('images', newImages[i]);
      }
    }

    try {
      await api.put(`/products/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage({ type: 'success', text: 'Produto atualizado com sucesso!' });
      setTimeout(() => {
        navigate('/my-products');
      }, 2000);
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Falha ao atualizar produto.' });
    }
  };

  if (loading) {
    return <div className="container">Carregando produto para edição...</div>;
  }

  return (
    <FormContainer>
      <h2>Editar Anúncio</h2>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Título:</label>
        <input
          type="text"
          id="title"
          placeholder="Título do produto"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label htmlFor="description">Descrição:</label>
        <textarea
          id="description"
          placeholder="Descreva seu produto em detalhes..."
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        ></textarea>

        <label htmlFor="price">Preço:</label>
        <input
          type="number"
          id="price"
          placeholder="Preço (R$)"
          value={price}
          onChange={(e) => setPrice(parseFloat(e.target.value))}
          min="0"
          step="0.01"
          required
        />

        <label htmlFor="category">Categoria:</label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="">Selecione uma categoria</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <label>Fotos Atuais:</label>
        <div className="image-preview-container">
          {existingImages.map((src, index) => (
            <div key={index} className="image-preview-item">
              <img src={src} alt={`Existing ${index}`} />
              <button type="button" onClick={() => handleRemoveExistingImage(src)}>X</button>
            </div>
          ))}
        </div>

        <label htmlFor="newImages">Adicionar Novas Fotos (até {5 - existingImages.length} restantes):</label>
        <input
          type="file"
          id="newImages"
          accept="image/*"
          multiple
          onChange={handleNewImageChange}
        />
        {newImagePreviews.length > 0 && (
          <div className="image-preview-container">
            {newImagePreviews.map((src, index) => (
              <div key={index} className="image-preview-item">
                <img src={src} alt={`New Preview ${index}`} />
              </div>
            ))}
          </div>
        )}

        <button type="submit">Atualizar Anúncio</button>
      </form>
    </FormContainer>
  );
};

export default EditProductPage;
