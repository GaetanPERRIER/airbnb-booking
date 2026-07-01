const express = require('express');
const { Pool } = require('pg');
const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
  host: process.env.DB_HOST || 'db',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'secret',
  database: process.env.DB_NAME || 'airbnb',
  port: process.env.DB_PORT || 5432,
});

app.use(express.json());

// Middleware CORS pour le développement
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  next();
});

// GET /api/logements avec filtres optionnels
app.get('/api/logements', async (req, res) => {
  try {
    const { ville, prix_max, type } = req.query;
    let query = 'SELECT * FROM logements WHERE 1=1';
    const params = [];

    if (ville) {
      params.push(ville);
      query += ` AND ville ILIKE $${params.length}`;
    }
    if (prix_max) {
      params.push(prix_max);
      query += ` AND prix_nuit <= $${params.length}`;
    }
    if (type) {
      params.push(type);
      query += ` AND type = $${params.length}`;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Erreur GET /api/logements:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/logements/:id
app.get('/api/logements/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM logements WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Logement non trouvé' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erreur GET /api/logements/:id:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/reservations
app.post('/api/reservations', async (req, res) => {
  try {
    const { logement_id, nom_client, email, date_debut, date_fin, prix_total } = req.body;

    if (!logement_id || !nom_client || !email || !date_debut || !date_fin || !prix_total) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    const result = await pool.query(
      'INSERT INTO reservations (logement_id, nom_client, email, date_debut, date_fin, prix_total) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [logement_id, nom_client, email, date_debut, date_fin, prix_total]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Erreur POST /api/reservations:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reservations
app.get('/api/reservations', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT r.*, l.titre FROM reservations r JOIN logements l ON r.logement_id = l.id ORDER BY r.created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Erreur GET /api/reservations:', err);
    res.status(500).json({ error: err.message });
  }
});

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 API démarrée sur le port ${PORT}`);
});
