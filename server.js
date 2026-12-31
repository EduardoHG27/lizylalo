const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Servir tu página estática y todas sus carpetas
app.use(express.static(__dirname));

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Crear tabla automáticamente al iniciar
pool.query(`
  CREATE TABLE IF NOT EXISTS rsvp (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    attendance TEXT NOT NULL,
    message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  )
`).catch(err => console.error('DB init error:', err));

app.post('/api/rsvp', async (req, res) => {
  const { name, attendance, message } = req.body;
  if (!name || !attendance) {
    return res.status(400).json({ ok: false, error: 'Faltan campos' });
  }
  try {
    await pool.query(
      'INSERT INTO rsvp (name, attendance, message) VALUES ($1, $2, $3)',
      [name, attendance, message || '']
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false });
  }
});

app.get('/api/rsvp', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, attendance, message, created_at FROM rsvp ORDER BY created_at DESC'
    );
    res.json({ ok: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Servidor en puerto ${PORT}`));