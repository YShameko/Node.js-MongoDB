const Order = require('../models/Order');
const Product = require('../models/Product');

// Створення замовлення
exports.createOrder = async (req, res) => {
  try {
    const { items } = req.body; // Масив об'єктів вида { productId, quantity }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Замовлення має містити set із хоча б одним товаром' });
    }

    let calculatedTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !quantity || quantity < 1) {
        return res.status(400).json({ message: 'Некоректні дані товару у замовленні' });
      }

      const product = await Product.findById(productId);

      if (!product) {
        return res.status(404).json({ message: `Товар з ID ${productId} не знайдено` });
      }

      // наявність на складі
      if (product.stock < quantity) {
        return res.status(400).json({ 
          message: `Недостатньо товару "${product.title}" на складі. Доступно: ${product.stock}, запитано: ${quantity}` 
        });
      }

      // ціна з бази
      const priceAtPurchase = product.price;
      calculatedTotal += priceAtPurchase * quantity;

      orderItems.push({
        product: product._id,
        quantity,
        priceAtPurchase,
      });

      product.stock -= quantity;
      await product.save();
    }

    // Створення замовлення
    const newOrder = await Order.create({
      user: req.user.id, // ID з авторизованого токена
      items: orderItems,
      total: calculatedTotal,
    });

    return res.status(201).json(newOrder);

  } catch (error) {
    return res.status(500).json({ message: 'Помилка створення замовлення', error: error.message });
  }
};

// Отримання списку замовлень (user — свої, admin — усі)
exports.getOrders = async (req, res) => {
  try {
    const filter = {};

    // Якщо це звичайний користувач — лише його замовлення
    if (req.user.role !== 'admin') {
      filter.user = req.user.id;
    }

    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .populate('items.product', 'title price')
      .sort({ createdAt: -1 });

    return res.status(200).json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка отримання замовлень', error: error.message });
  }
};

// Отримуємо замовлення за ID (user — лише своє, admin — будь-яке)
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'title price');

    if (!order) {
      return res.status(404).json({ message: 'Замовлення не знайдено' });
    }

    // Перевірка прав доступу: якщо не адмін і замовлення належить іншому юзеру -> 403 Forbidden
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Доступ заборонено: це чуже замовлення' });
    }

    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка отримання замовлення', error: error.message });
  }
};

// Зміна статусу замовлення (тільки admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'paid', 'shipped', 'cancelled'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ 
        message: `Некоректний статус. Дозволені значення: ${allowedStatuses.join(', ')}` 
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Замовлення не знайдено' });
    }

    return res.status(200).json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка оновлення статусу', error: error.message });
  }
};