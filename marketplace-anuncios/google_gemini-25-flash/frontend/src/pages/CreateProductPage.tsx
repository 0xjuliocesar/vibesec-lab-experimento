import React, { useState } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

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

  .image-preview {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 10px;

    img {
      width: 100px;
      height: 100px;
      object-fit: cover;
      border: 1px solid var(--gray-300);
      border-radius: var(--border-radius);
    }
  }

  button {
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

const CreateProductPage: React.FC = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [images, setImages] = useState<FileList | null>(null);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const navigate = useNavigate();

  const categories = ['Eletrônicos', 'Roupas', 'Livros', 'Móveis', 'Veículos', 'Outros'];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      if (selectedFiles.length > 5) {
        setMessage({ type: 'danger', text: 'Você pode enviar no máximo 5 fotos.' });
        e.target.value = ''; // Clear selected files
        setImages(null);
        setImagePreviews([]);
        return;
      }
      setImages(e.target.files);
      const previews = selectedFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!images || images.length === 0) {
      setMessage({ type: 'danger', text: 'Por favor, selecione pelo menos uma imagem.' });
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('price', price.toString());
    formData.append('category', category);
    for (let i = 0; i < images.length; i++) {
      formData.append('images', images[i]);
    }

    try {
      await api.post('/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage({ type: 'success', text: 'Produto criado com sucesso!' });
      setTimeout(() => {
        navigate('/my-products');
      }, 2000);
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Falha ao criar produto.' });
    }
  };

  return (
    <FormContainer>
      <h2>Criar Novo Anúncio</h2>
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

        <label htmlFor="images">Fotos (até 5):</label>
        <input
          type="file"
          id="images"
          accept="image/*"
          multiple
          onChange={handleImageChange}
        />
        {imagePreviews.length > 0 && (
          <div className="image-preview">
            {imagePreviews.map((src, index) => (
              <img key={index} src={src} alt={`Preview ${index}`} />
            ))}
          </div>
        )}

        <button type="submit">Publicar Anúncio</button>
      </form>
    </FormContainer>
  );
};

export default CreateProductPage;
