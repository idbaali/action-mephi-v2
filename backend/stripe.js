
// ==========================================
// CONFIGURATION STRIPE - ACTION MEPHI
// ==========================================

const path = require("node:path");

// Chargement des variables d'environnement
require("dotenv").config({
    path: path.join(__dirname, ".env")
});

// Récupération de la clé secrète Stripe
const secretKey = process.env.STRIPE_SECRET_KEY;

// Vérification de la clé de test
if (!secretKey || !secretKey.startsWith("sk_test_")) {

    throw new Error(
        "Clé secrète Stripe de test manquante ou invalide."
    );
}

// Initialisation de Stripe
const stripe = require("stripe")(secretKey);

// Exportation pour utilisation dans server.js
module.exports = stripe;
