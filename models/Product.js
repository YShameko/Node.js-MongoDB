const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Назва товару є обов\'язковою'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  price: {
    type: Number,
    required: [true, 'Ціна є обов\'язковою'],
    min: [0, 'Ціна не може бути від\'ємною'],
  },
  stock: {
    type: Number,
    min: [0, 'Кількість не може бути від\'ємною'],
    default: 0,
  },
  category: {
    type: String,
    required: [true, 'Категорія є обов\'язковою'],
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);