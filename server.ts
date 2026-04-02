import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'autoclaim-secret-key';

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cors());
  app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

  // Database initialization
  const db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      type TEXT NOT NULL,
      expiryDate TEXT NOT NULL,
      status TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users (id)
    );

    CREATE TABLE IF NOT EXISTS claims (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL,
      description TEXT NOT NULL,
      images TEXT NOT NULL,
      firText TEXT,
      aiResults TEXT,
      status TEXT NOT NULL,
      feedback TEXT,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users (id)
    );
  `);

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: 'Forbidden' });
      req.user = user;
      next();
    });
  };

  // API Routes
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      await db.run(
        'INSERT INTO users (id, name, email, password, role, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
        [id, name, email, hashedPassword, role, createdAt]
      );
      const token = jwt.sign({ id, email, role, name }, JWT_SECRET);
      res.json({ token, user: { id, name, email, role } });
    } catch (error: any) {
      if (error.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: 'Email already exists' });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  });

  app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
    const user = await db.get('SELECT id, name, email, role FROM users WHERE id = ?', [req.user.id]);
    res.json(user);
  });

  // Document Routes
  app.get('/api/documents', authenticateToken, async (req: any, res) => {
    const docs = await db.all('SELECT * FROM documents WHERE userId = ?', [req.user.id]);
    res.json(docs);
  });

  app.post('/api/documents', authenticateToken, async (req: any, res) => {
    const { type, expiryDate, status } = req.body;
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    await db.run(
      'INSERT INTO documents (id, userId, type, expiryDate, status, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      [id, req.user.id, type, expiryDate, status, createdAt]
    );
    res.json({ id, type, expiryDate, status, createdAt });
  });

  app.delete('/api/documents/:id', authenticateToken, async (req: any, res) => {
    await db.run('DELETE FROM documents WHERE id = ? AND userId = ?', [req.params.id, req.user.id]);
    res.json({ success: true });
  });

  // Claim Routes
  app.get('/api/claims', authenticateToken, async (req: any, res) => {
    let claims;
    if (req.user.role === 'assessor') {
      claims = await db.all('SELECT * FROM claims ORDER BY createdAt DESC');
    } else {
      claims = await db.all('SELECT * FROM claims WHERE userId = ? ORDER BY createdAt DESC', [req.user.id]);
    }
    res.json(claims.map(c => ({ ...c, images: JSON.parse(c.images), aiResults: JSON.parse(c.aiResults) })));
  });

  app.post('/api/claims', authenticateToken, async (req: any, res) => {
    const { description, images, firText, aiResults } = req.body;
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    await db.run(
      'INSERT INTO claims (id, userId, userName, description, images, firText, aiResults, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, req.user.id, req.user.name, description, JSON.stringify(images), firText, JSON.stringify(aiResults), 'pending', createdAt]
    );
    res.json({ id, status: 'pending', createdAt });
  });

  app.patch('/api/claims/:id', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'assessor') return res.status(403).json({ error: 'Forbidden' });
    const { status, feedback } = req.body;
    await db.run('UPDATE claims SET status = ?, feedback = ? WHERE id = ?', [status, feedback, req.params.id]);
    res.json({ success: true });
  });

  // Upload Route
  app.post('/api/upload', authenticateToken, upload.array('files'), (req: any, res) => {
    const urls = (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`);
    res.json({ urls });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
