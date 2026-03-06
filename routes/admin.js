const express = require('express');
const path = require('path');
const router = express.Router();
const db = require('../config/db');

// Identifiants admin codés en dur (V1)
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin';

// Middleware de vérification admin
function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) {
        next();
    } else {
        res.status(401).json({ error: 'Non autorisé' });
    }
}

// Page login admin (servie depuis public)
router.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'admin-login.html'));
});

// POST /admin/login
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USER && password === ADMIN_PASS) {
        req.session.isAdmin = true;
        res.json({ success: true });
    } else {
        res.status(401).json({ error: 'Identifiants incorrects' });
    }
});

// Déconnexion admin
router.post('/logout', requireAdmin, (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// GET /admin/api/agents (liste des agents ayant discuté avec leurs infos)
router.get('/api/agents', requireAdmin, async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT DISTINCT a.matricule, a.nom, a.prenom, a.pdf
            FROM agents a
            INNER JOIN messages m ON a.matricule = m.matricule
            ORDER BY a.matricule
        `);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /admin/api/agent/:matricule (infos d'un agent)
router.get('/api/agent/:matricule', requireAdmin, async (req, res) => {
    const { matricule } = req.params;
    try {
        const [rows] = await db.query('SELECT matricule, nom, prenom, pdf FROM agents WHERE matricule = ?', [matricule]);
        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.status(404).json({ error: 'Agent non trouvé' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// GET /admin/api/conversation/:matricule
router.get('/api/conversation/:matricule', requireAdmin, async (req, res) => {
    const { matricule } = req.params;
    try {
        const [rows] = await db.query(
            'SELECT sender, message, created_at FROM messages WHERE matricule = ? ORDER BY created_at ASC',
            [matricule]
        );
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;