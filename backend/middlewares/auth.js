const supabase = require('../client/supabase'); // Import the Supabase client singleton

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];

  if (!authHeader) {
    return res.status(401).json({ message: 'Missing authorization header' });
  }

  const token = authHeader.split(' ')[1]; // Extract the token from "Bearer <token>"

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  req.user = data.user; // Save user info to req.user
  next(); // Proceed to the next middleware or route handler
};

module.exports = authMiddleware;