const Product = require('../models/Product');

// список товарів з пагінацією та фільтрацією за категорією
exports.getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const category = req.query.category;

    const filter = {};
    if (category) {
      filter.category = new RegExp(`^${category.trim()}$`, 'i');
    }

    const skip = (page - 1) * limit;

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalProducts / limit);

    return res.status(200).json({
      page,
      limit,
      totalProducts,
      totalPages,
      products,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Помилка отримання товарів', error: error.message });
  }
};

// Отримуємо один товар за ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Товар не знайдено' });
    }

    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка отримання товару', error: error.message });
  }
};

// створюємо товар (тільки admin)
exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, stock, category } = req.body;

    if (!title || price === undefined || !category) {
      return res.status(400).json({ message: 'Поля title, price та category є обов\'язковими' });
    }

    const newProduct = await Product.create({
      title,
      description,
      price,
      stock,
      category,
    });

    return res.status(201).json(newProduct);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка створення товару', error: error.message });
  }
};

// оновлюємо товар (тільки admin)
exports.updateProduct = async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true } // повертає оновлений об'єкт та перевіряє min: 0
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: 'Товар не знайдено' });
    }

    return res.status(200).json(updatedProduct);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка оновлення товару', error: error.message });
  }
};

// видаляємо товар (тільки admin)
exports.deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return res.status(404).json({ message: 'Товар не знайдено' });
    }

    return res.status(200).json({ message: 'Товар успішно видалено' });
  } catch (error) {
    return res.status(500).json({ message: 'Помилка видалення товару', error: error.message });
  }
};