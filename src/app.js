const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const errorHandler = require('./middleware/errorMiddleware');


const authRoutes = require('./routes/v1/authRoutes');
const productRoutes = require('./routes/v1/productRoutes');
const cartRoutes = require('./routes/v1/cartRoutes');
const addressRoutes = require('./routes/v1/addressRoutes');
const userRoutes = require('./routes/v1/userRoutes');
const orderRoutes = require('./routes/v1/orderRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan('dev'));

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/v1/auth', authRoutes);

app.use('/api/v1/products', productRoutes);

app.use('/api/v1/cart', cartRoutes);

app.use('/api/v1/addresses', addressRoutes);

app.use('/api/v1/users', userRoutes);

app.use('/api/v1/orders', orderRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.use(errorHandler);

module.exports = app;
