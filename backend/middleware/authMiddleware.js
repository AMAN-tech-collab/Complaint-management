const jwt = require('jsonwebtoken');
const db = require('../db');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'antigravity_secret_key');

      // ✅ FIXED: MySQL2 syntax (? placeholder, result[0][0])
      const result = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);

      if (result[0].length === 0) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      req.user = result[0][0];
      next();
    } catch (error) {
      console.error('Auth Middleware Error:', error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };