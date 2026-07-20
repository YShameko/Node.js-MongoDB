const Product = require('../models/productModel');

// Отримати всі товари
// GET /api/products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "Не вдалося отримати товари", error: error.message });
    }
};

// Отримати один товар за ID
// GET /api/products/:id
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ message: "Товар не знайдено" });
        }
        
        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: "Помилка при отриманні товару", error: error.message });
    }
};

// Створити новий товар
// POST /api/products
const createProduct = async (req, res) => {
    try {
        // Деструктуризуємо 'name' замість 'title'
        const { name, price, category, stock } = req.body;
        
        const newProduct = new Product({
            name,
            price,
            category,
            stock
        });

        await newProduct.save();
        res.status(201).json({ message: "Товар створено успішно", product: newProduct });
    } catch (error) {
        res.status(400).json({ message: "Не вдалося створити товар", error: error.message });
    }
};

// Оновити існуючий товар
// PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: "Товар для оновлення не знайдено" });
        }

        res.status(200).json({ message: "Товар оновлено", product: updatedProduct });
    } catch (error) {
        res.status(400).json({ message: "Не вдалося оновити товар", error: error.message });
    }
};

// Видалити товар
// DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({ message: "Товар для видалення не знайдено" });
        }

        res.status(200).json({ message: "Товар успішно видалено", product: deletedProduct });
    } catch (error) {
        res.status(500).json({ message: "Не вдалося видалити товар", error: error.message });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};