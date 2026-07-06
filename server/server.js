import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Setup environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_finai_jwt_key_2026_safe_hash';
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(helmet());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());

// Rate Limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per window
  message: { error: 'Too many login attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

// Helper database functions
const readDatabase = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify({ users: [] }, null, 2));
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file:', err);
    return { users: [] };
  }
};

const writeDatabase = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to database file:', err);
  }
};

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token;
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied. Please log in.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.clearCookie('token');
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
};

// Input sanitization and safety helpers
const sanitizeInput = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
};

// Routes

// 1. Sign Up API
app.post('/api/auth/signup', (e, res) => {
  const { name, email, phone, password, confirmPassword } = e.body;

  // Validation checks
  if (!name || !email || !password || !confirmPassword) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  const cleanName = sanitizeInput(name);
  const cleanEmail = sanitizeInput(email).toLowerCase();
  const cleanPhone = sanitizeInput(phone);

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: 'Invalid email address format.' });
  }

  // Password confirmation check
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  // Password strength validation: min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ 
      error: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.' 
    });
  }

  const db = readDatabase();
  
  // Duplicate check
  const duplicate = db.users.find(u => u.email === cleanEmail);
  if (duplicate) {
    return res.status(400).json({ error: 'An account with this email address already exists.' });
  }

  // Hash password
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  // Create new user object
  const newUser = {
    id: Date.now(),
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone || '',
    password: hashedPassword,
    role: 'User', // Default role
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDatabase(db);

  res.status(201).json({ message: 'Registration successful! You can now log in.' });
});

// 2. Login API
app.post('/api/auth/login', loginLimiter, (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  const cleanEmail = email.toLowerCase();
  const db = readDatabase();

  // Find user
  const user = db.users.find(u => u.email === cleanEmail);
  if (!user) {
    return res.status(400).json({ error: 'Incorrect email or password.' });
  }

  // Validate password
  const validPass = bcrypt.compareSync(password, user.password);
  if (!validPass) {
    return res.status(400).json({ error: 'Incorrect email or password.' });
  }

  // Generate JWT Access Token
  const token = jwt.sign(
    { 
      userId: user.id, 
      name: user.name, 
      email: user.email, 
      role: user.role 
    },
    JWT_SECRET,
    { expiresIn: '1h' } // 1 hour expiration
  );

  // Set Secure Cookie
  res.cookie('token', token, {
    httpOnly: true, // Secure, prevents XSS access
    secure: false, // In local dev we use HTTP
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000 // 1 hour in ms
  });

  res.status(200).json({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  });
});

// 3. Logout API
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ message: 'Logged out successfully.' });
});

// 4. Profile API (Protected)
app.get('/api/auth/profile', authenticateToken, (req, res) => {
  const db = readDatabase();
  const user = db.users.find(u => u.id === req.user.userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  res.status(200).json({
    userId: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role
  });
});

// 5. Update Profile API (Protected)
app.put('/api/auth/update-profile', authenticateToken, (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required fields.' });
  }

  const cleanName = sanitizeInput(name);
  const cleanEmail = sanitizeInput(email).toLowerCase();
  const cleanPhone = sanitizeInput(phone);

  const db = readDatabase();
  const userIdx = db.users.findIndex(u => u.id === req.user.userId);

  if (userIdx === -1) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  // Duplicate email check (if changing email)
  if (db.users[userIdx].email !== cleanEmail) {
    const emailExists = db.users.find(u => u.email === cleanEmail);
    if (emailExists) {
      return res.status(400).json({ error: 'This email is already in use by another account.' });
    }
  }

  // Update profile details
  db.users[userIdx].name = cleanName;
  db.users[userIdx].email = cleanEmail;
  db.users[userIdx].phone = cleanPhone || '';

  writeDatabase(db);

  // Resign JWT in cookie to update details
  const updatedUser = db.users[userIdx];
  const token = jwt.sign(
    { 
      userId: updatedUser.id, 
      name: updatedUser.name, 
      email: updatedUser.email, 
      role: updatedUser.role 
    },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.cookie('token', token, {
    httpOnly: true,
    secure: false,
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000
  });

  res.status(200).json({
    userId: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    phone: updatedUser.phone,
    role: updatedUser.role
  });
});

// Run server
app.listen(PORT, () => {
  console.log(`[FinAi Backend] Express server running at http://localhost:${PORT}`);
});
