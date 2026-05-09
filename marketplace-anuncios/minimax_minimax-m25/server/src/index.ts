import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import listingRoutes from './routes/listings';
import categoryRoutes from './routes/categories';
import messageRoutes from './routes/messages';
import reviewRoutes from './routes/reviews';
import adminRoutes from './routes/admin';
import path from 'path';
import fs from 'fs';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize database and seed categories
async function main() {
  await prisma.$connect();
  
  // Seed categories
  const categories = [
    { name: 'Eletrônicos', slug: 'eletronicos' },
    { name: 'Veículos', slug: 'veiculos' },
    { name: 'Imóveis', slug: 'imoveis' },
    { name: 'Móveis', slug: 'moveis' },
    { name: 'Roupas', slug: 'roupas' },
    { name: 'Esportes', slug: 'esportes' },
    { name: 'Livros', slug: 'livros' },
    { name: 'Outros', slug: 'outros' }
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat
    });
  }

  // Create admin user if not exists
  const adminExists = await prisma.user.findUnique({
    where: { email: 'admin@marketplace.com' }
  });

  if (!adminExists) {
    const bcrypt = require('bcryptjs');
    await prisma.user.create({
      data: {
        email: 'admin@marketplace.com',
        password: bcrypt.hashSync('admin123', 10),
        name: 'Administrador',
        isAdmin: true,
        emailVerified: true
      }
    });
  }

  console.log('Database initialized');
}

main()
  .catch(console.error)
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });

export { prisma };
