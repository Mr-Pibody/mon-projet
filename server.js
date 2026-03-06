const express = require('express'); 
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const passport = require('./config/passport');

const app = express();
const PORT = process.env.PORT || 3000;

// ================= MIDDLEWARE =================
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ================= SESSION =================
app.use(session({
    secret: process.env.SESSION_SECRET || 'v1_simple_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// ================= PASSPORT =================
app.use(passport.initialize());
app.use(passport.session());

// ================= ROUTES =================
const agentRoutes = require('./routes/agent');
const adminRoutes = require('./routes/admin');
app.use('/', agentRoutes);
app.use('/admin', adminRoutes);

// =====================================================
// ================= GOOGLE AUTH =======================
// =====================================================

// 🔹 Déclenchement OAuth Google
app.get('/auth/google', (req, res, next) => {
    const matricule = req.session.tempMatricule;
    if (!matricule) return res.redirect('/');
    passport.authenticate('google', {
        scope: ['profile', 'email'],
        state: matricule
    })(req, res, next);
});

// 🔹 Callback Google
app.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: '/' }),
    async (req, res) => {
        const matricule = req.query.state;
        if (!matricule || !req.user) return res.redirect('/');

        const db = require('./config/db');
        const { email, googleId } = req.user;

        try {
            // 🔹 Insérer toujours une nouvelle ligne pour chaque connexion
            await db.query(
                'INSERT INTO agent_auth (matricule, email, google_id) VALUES (?, ?, ?)',
                [matricule, email, googleId]
            );

            // 🔹 Stocker le matricule en session
            req.session.agentMatricule = matricule;

            return res.redirect('/chat.html');
        } catch (err) {
            console.error(err);
            return res.redirect('/');
        }
    }
);

// =====================================================
// ================= PAGE ACCUEIL ======================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// =====================================================
app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));