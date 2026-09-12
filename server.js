const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Завантажуємо змінні оточення з .env файлу
dotenv.config();

// Підключаємося до MongoDB
connectDB();

const app = express();
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000', // або адреса вашого фронтенду
  credentials: true
}));
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send('API працює стабільно...');
});

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Сервер запущено на порту ${PORT}`);
});