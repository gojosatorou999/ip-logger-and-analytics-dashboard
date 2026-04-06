const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database Setup
const db = new sqlite3.Database('./logs.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ip TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            method TEXT,
            endpoint TEXT,
            userAgent TEXT
        )`);
    }
});

// Logging Middleware
app.use((req, res, next) => {
    // Get IP from request
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const method = req.method;
    const endpoint = req.originalUrl;
    const userAgent = req.headers['user-agent'];

    // Don't log static assets or the log viewer itself to keep it clean (optional)
    if (!endpoint.startsWith('/api/logs')) {
      const stmt = db.prepare(`INSERT INTO logs (ip, method, endpoint, userAgent) VALUES (?, ?, ?, ?)`);
      stmt.run(ip, method, endpoint, userAgent);
      stmt.finalize();
    }

    next();
});

// API Routes
app.get('/api/logs', (req, res) => {
    const { ip, date } = req.query;
    let query = `SELECT * FROM logs WHERE 1=1`;
    let params = [];

    if (ip) {
        query += ` AND ip LIKE ?`;
        params.push(`%${ip}%`);
    }

    if (date) {
        // Simple date matching (start of day)
        query += ` AND strftime('%Y-%m-%d', timestamp) = ?`;
        params.push(date);
    }

    query += ` ORDER BY timestamp DESC`;

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ logs: rows });
    });
});

app.get('/api/stats', (req, res) => {
    const statsQuery = `
        SELECT 
            (SELECT COUNT(*) FROM logs) as totalLogs,
            (SELECT COUNT(DISTINCT ip) FROM logs) as uniqueIps,
            (SELECT ip FROM logs GROUP BY ip ORDER BY COUNT(*) DESC LIMIT 1) as topIp
    `;

    db.get(statsQuery, [], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(row);
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
