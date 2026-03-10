import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { getPool, query } from './db.js';

const app = express();
app.get("/", (req, res) => {
  res.send("API Pneusfinder attiva");
});

const port = process.env.PORT || 3000;
const corsOrigin = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: corsOrigin === '*' ? true : corsOrigin }));
app.use(express.json());

const demoResults = [
  {
    id: 1,
    shop: 'Demo Gomme Store',
    brand: 'Michelin',
    model: 'Pilot Sport 5',
    size: '225/40 R18',
    season: 'Estivo',
    price: 129.9,
    stock: 'Disponibile',
    url: 'https://example.com/michelin-pilot-sport-5'
  },
  {
    id: 2,
    shop: 'Tyre Market Demo',
    brand: 'Pirelli',
    model: 'P Zero',
    size: '225/40 R18',
    season: 'Estivo',
    price: 134.5,
    stock: 'Disponibile',
    url: 'https://example.com/pirelli-p-zero'
  },
  {
    id: 3,
    shop: 'Pneus Demo Outlet',
    brand: 'Goodyear',
    model: 'Eagle F1 Asymmetric 6',
    size: '225/40 R18',
    season: 'Estivo',
    price: 126.0,
    stock: 'Ultimi pezzi',
    url: 'https://example.com/goodyear-eagle-f1'
  }
];

async function ensureSchema() {
  const pool = getPool();
  if (!pool) return;

  await query(`
    CREATE TABLE IF NOT EXISTS searches (
      id SERIAL PRIMARY KEY,
      query_text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

app.get('/health', async (_req, res) => {
  try {
    const pool = getPool();
    if (!pool) {
      return res.json({ ok: true, db: false, message: 'API attiva senza database configurato' });
    }
    await query('SELECT 1');
    res.json({ ok: true, db: true });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.get('/api/ping', (_req, res) => {
  res.json({ ok: true, message: 'Pneusfinder API online' });
});

app.get('/api/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const size = String(req.query.size || q || '225/40 R18').trim();

  try {
    const pool = getPool();
    if (pool && q) {
      await query('INSERT INTO searches (query_text) VALUES ($1)', [q]);
    }

    const results = demoResults.map(item => ({ ...item, size }));
    res.json({
      ok: true,
      query: q || size,
      count: results.length,
      results
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.get('/api/searches/recent', async (_req, res) => {
  try {
    const pool = getPool();
    if (!pool) {
      return res.json({ ok: true, items: [] });
    }

    const { rows } = await query(
      'SELECT id, query_text, created_at FROM searches ORDER BY created_at DESC LIMIT 20'
    );

    res.json({ ok: true, items: rows });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

ensureSchema()
  .then(() => {
    app.listen(port, () => {
      console.log(`Pneusfinder API in ascolto sulla porta ${port}`);
    });
  })
  .catch(error => {
    console.error('Errore avvio server:', error);
    process.exit(1);
  });
