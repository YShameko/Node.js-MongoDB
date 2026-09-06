const User = require('../models/User');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // 1. Чи є усі обов'язкові поля
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'Всі поля (email, password, name) є обов\'язковими' });
    }

    // 2. Валідація формату email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Невалідна email адреса' });
    }

    // 3. Перевірка довжини пароля до хешування
    if (password.length < 8) {
      return res.status(400).json({ message: 'Пароль повинен містити мінімум 8 символів' });
    }

    // 4. Перевірка унікальності email
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'Користувач з таким email вже існує' });
    }

    // 5. Хешування пароля (salt rounds = 10)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 6. Створення користувача (явним чином задаємо role: 'user', незалежно від того, що отримали у req.body.role)
    const newUser = await User.create({
      email,
      password: hashedPassword,
      name,
      role: 'user',
    });

    // 7. Повертаємо об'єкт без поля password
    const userResponse = {
      _id: newUser._id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      createdAt: newUser.createdAt,
    };

    return res.status(201).json(userResponse);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};