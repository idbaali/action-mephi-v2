const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

// Selection du mode Stripe
const mode = process.env.STRIPE_MODE || "test";

if (!["test", "live"].includes(mode)) {
    throw new Error("Mode Stripe invalide.");
}

const secretKey = mode === "live"
    ? process.env.STRIPE_LIVE_KEY
    : process.env.STRIPE_SECRET_KEY;

// Verification de la cle
const validKey = mode === "live"
    ? /^(sk_live_|rk_live_)/.test(secretKey || "")
    : /^(sk_test_|rk_test_)/.test(secretKey || "");

if (!validKey) {
    throw new Error("Cle Stripe manquante ou invalide.");
}

// Initialisation de Stripe
const stripe = require("stripe")(secretKey);

console.log("Stripe initialise en mode :", mode);

module.exports = stripe;
