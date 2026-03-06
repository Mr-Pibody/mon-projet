const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('./db');

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
    passReqToCallback: true // 🔹 pour récupérer state
}, async (req, accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails[0].value;
        const googleId = profile.id;
        const nom = profile.name.familyName || '';
        const prenom = profile.name.givenName || '';
        const matricule = req.query.state; // 🔹 matricule envoyé depuis /auth/google

        // 🔹 Toujours retourner les infos de l'utilisateur avec le matricule choisi
        return done(null, { email, googleId, nom, prenom, matricule, isNew: true });

    } catch (err) {
        console.error('GoogleStrategy error:', err);
        return done(err, null);
    }
}));

passport.serializeUser((user, done) => {
    done(null, { email: user.email, matricule: user.matricule, isNew: true });
});

passport.deserializeUser(async (obj, done) => {
    done(null, obj);
});

module.exports = passport;