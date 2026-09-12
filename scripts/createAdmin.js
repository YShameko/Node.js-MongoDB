const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const createAdmin = async () => {
  try {
    // Отримуємо аргументи з командного рядка: node scripts/createAdmin.js <email> <password> <name>
    const args = process.argv.slice(2);
    const email = args[0] || process.env.ADMIN_EMAIL;
    const password = args[1] || process.env.ADMIN_PASSWORD;
    const name = args[2] || 'System Admin';

    if (!email || !password) {
      console.error('❌ Помилка: Вкажіть email та пароль!');
      console.log('Використання: node scripts/createAdmin.js admin@shop.com StrongPass123 [Name]');
      process.exit(1);
    }

    if (password.length < 8) {
      console.error('❌ Помилка: Пароль повинен містити мінімум 8 символів');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Підключено до бази даних...');

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.error(`❌ Користувач з email ${email} вже існує!`);
      await mongoose.disconnect();
      process.exit(1);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const adminUser = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role: 'admin',
    });

    console.log(`🎉 Адміністратора успішно створено!`);
    console.log(`ID: ${adminUser._id}`);
    console.log(`Email: ${adminUser.email}`);
    console.log(`Role: ${adminUser.role}`);

    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('❌ Помилка під час створення адміна:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

createAdmin();