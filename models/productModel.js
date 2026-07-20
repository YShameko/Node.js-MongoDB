const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Назва товару є обов'язковою"],
        trim: true
    },
    price: {
        type: Number,
        required: [true, "Ціна товару є обов'язковою"],
        min: [0, "Ціна не може бути меншою за 0"]
    },
    category: {
        type: String,
        required: [true, "Категорія товару є обов'язковою"],
        trim: true
    },
    stock: {
        type: Number,
        default: 0,
        min: [0, "Кількість на складі не може бути меншою за 0"]
    }
}, {
    timestamps: true // додасть поля createdAt та updatedAt
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;