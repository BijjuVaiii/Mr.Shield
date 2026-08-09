import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { apiRouter } from './routes/api.js';
import { getDb, getAllScanRecords } from './db.js';
import { analyzeTarget } from './services/phishingEngine.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Mount API router
app.use('/api', apiRouter);

// Serve static frontend files if production build exists
const distClientPath = path.resolve(process.cwd(), 'dist');
app.use(express.static(distClientPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distClientPath, 'index.html'), (err) => {
    if (err) {
      res.send(`
        <div style="font-family: sans-serif; padding: 40px; background: #0B0F19; color: #00F0FF; min-height: 100vh;">
          <h1>🛡 Mr. Shield Backend Server Running on Port ${PORT}</h1>
          <p style="color: #94A3B8;">Frontend dev server is running on <a href="http://localhost:5173" style="color: #00F0FF;">http://localhost:5173</a></p>
        </div>
      `);
    }
  });
});

async function seedDemoData() {
  getDb();
  const existing = await getAllScanRecords(5);
  if (existing.length === 0) {
    console.log('[Seed] Seeding demo scans for instant platform demonstration...');
    await analyzeTarget('quishing-demo-paypal', 'qr');
    await analyzeTarget('shortened-phishing-demo', 'url');
    await analyzeTarget('https://google.com', 'url');
  }
}

app.listen(Number(PORT), '0.0.0.0', async () => {
  console.log(`[Server] Mr. Shield Active Firewall backend running on http://0.0.0.0:${PORT}`);
  await seedDemoData();
});
