const express = require('express');
const router = express.Router();
const db = require('../config/db');

function requireAgent(req, res, next) {
    if (req.session && req.session.agentMatricule) {
        next();
    } else {
        res.status(401).json({ error: 'Non autorisé' });
    }
}

// Route POST /login (connexion agent) - MODIFIÉE
router.post('/login', async (req, res) => {
    const { matricule } = req.body;
    console.log('Login attempt with matricule:', matricule);
    if (!matricule) {
        return res.status(400).json({ error: 'Matricule requis' });
    }

    try {
        const [rows] = await db.query('SELECT * FROM agents WHERE matricule = ?', [matricule]);
        if (rows.length > 0) {
            // Le matricule existe, on le stocke en session temporaire
            req.session.tempMatricule = matricule;
            // Sauvegarder explicitement la session pour être sûr
            req.session.save((err) => {
                if (err) console.error('Session save error:', err);
                console.log('Session après save:', req.session);
                res.json({ success: true, redirect: '/auth/google' });
            });
        } else {
            console.log('Matricule invalide:', matricule);
            res.status(401).json({ error: 'Matricule invalide' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route POST /logout (déconnexion agent)
router.post('/logout', requireAgent, (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Route GET /api/messages (historique de l'agent connecté)
router.get('/api/messages', requireAgent, async (req, res) => {
    const matricule = req.session.agentMatricule;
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

// Route POST /api/messages (envoyer un message, le bot répond)
router.post('/api/messages', requireAgent, async (req, res) => {
    const matricule = req.session.agentMatricule;
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message vide' });
    }

    try {
        await db.query(
            'INSERT INTO messages (matricule, sender, message) VALUES (?, ?, ?)',
            [matricule, 'agent', message]
        );

        const msgLower = message.toLowerCase().trim();
        let botResponse;

     
       


        if (msgLower === 'bonjour') {
            botResponse = 'Bonjour, comment allez-vous ?';
        } 
        else if (msgLower.includes('nom') || msgLower.includes('prénom')) {
            const [rows] = await db.query('SELECT nom, prenom FROM agents WHERE matricule = ?', [matricule]);
            if (rows.length > 0) {
                const { nom, prenom } = rows[0];
                botResponse = `Votre nom est ${prenom} ${nom}.`;
            } else {
                botResponse = 'Informations non trouvées.';
            }
        }
        else if (msgLower.includes('pdf') || msgLower.includes('document')) {
            const [rows] = await db.query('SELECT pdf FROM agents WHERE matricule = ?', [matricule]);
            if (rows.length > 0 && rows[0].pdf) {
                botResponse = `Votre PDF est disponible. <a href="/uploads/${rows[0].pdf}" target="_blank">Télécharger</a>`;
            } else {
                botResponse = 'Vous n\'avez pas de PDF associé.';
            }
        }
        else {
            botResponse = 'Message reçu.';
        }

        await db.query(
            'INSERT INTO messages (matricule, sender, message) VALUES (?, ?, ?)',
            [matricule, 'bot', botResponse]
        );

        res.json({ bot: botResponse });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

module.exports = router;

// Route POST /login (connexion agent) - MODIFIÉE
router.post('/login', async (req, res) => {
    const { matricule } = req.body;
    console.log('Login attempt with matricule:', matricule);
    if (!matricule) {
        return res.status(400).json({ error: 'Matricule requis' });
    }

    try {
        const [rows] = await db.query('SELECT * FROM agents WHERE matricule = ?', [matricule]);
        if (rows.length > 0) {
            req.session.tempMatricule = matricule;
            console.log('tempMatricule set, sessionID:', req.sessionID);
            req.session.save((err) => {
                if (err) console.error('Session save error:', err);
                res.json({ success: true, redirect: '/auth/google' });
            });
        } else {
            console.log('Matricule invalide:', matricule);
            res.status(401).json({ error: 'Matricule invalide' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});