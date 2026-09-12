const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { generateAndSaveTokens } = require('../utils/tokenService');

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

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email ? email.toLowerCase() : '' });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const accessToken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: process.env.ACCESS_TOKEN_TTL || '15m' }
    );

    const userResponse = {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      // без паролю
    };

    return res.status(200).json({
      accessToken,
      user: userResponse,
    });

  } catch (error) {
    return res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    // req.user.id потрапляє з authMiddleware
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Користувача не знайдено' });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email ? email.toLowerCase() : '' });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Генеруємо обидва токени, зберігаємо refresh у БД та встановлюємо cookie
    const accessToken = await generateAndSaveTokens(user, res);

    return res.status(200).json({
      accessToken,
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Помилка сервера', error: error.message });
  }
};

// POST /api/auth/refresh
exports.refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({ message: 'Refresh-токен відсутній у cookie' });
    }

    const storedToken = await RefreshToken.findOne({ token });
    if (!storedToken) {
      return res.status(401).json({ message: 'Refresh-токен відкликано або не знайдено' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (err) {
      await RefreshToken.deleteOne({ token });
      res.clearCookie('refreshToken');
      return res.status(401).json({ message: 'Refresh-токен недійсний або його термін закінчився' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: 'Користувача не знайдено' });
    }

    // видаляємо старий refresh-токен з БД
    await RefreshToken.deleteOne({ token });

    // нова пара токенів
    const newAccessToken = await generateAndSaveTokens(user, res);

    return res.status(200).json({ accessToken: newAccessToken });

  } catch (error) {
    return res.status(500).json({ message: 'Помилка оновлення токена', error: error.message });
  }
};

// POST /api/auth/logout
exports.logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      // Видаляємо refresh-токен з бази даних
      await RefreshToken.deleteOne({ token });
    }

    // Видаляємо cookie на клієнті
    res.clearCookie('refreshToken');

    return res.status(200).json({ message: 'Успішний вихід із системи' });
  } catch (error) {
    return res.status(500).json({ message: 'Помилка при виході', error: error.message });
  }
};