const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Не надано токен або неправильний формат заголовка' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodedPayload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    req.user = decodedPayload;
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Термін дії токена закінчився' });
    }

    if (error instanceof jwt.JsonWebTokenError || error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Невалідний токен' });
    }

    return res.status(401).json({ message: 'Помилка автентифікації' });
  }
};

module.exports = authMiddleware;