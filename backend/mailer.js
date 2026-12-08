
// ==========================================
// SERVICE DE MESSAGERIE LWS
// ACTION MEPHI
// ==========================================

const nodemailer = require("nodemailer");
const path = require("node:path");

// Chargement des variables d'environnement
require("dotenv").config({
    path: path.join(__dirname, ".env")
});

// Configuration du serveur SMTP
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",

//     auth: {
//         user: process.env.SMTP_USER,
//         pass: process.env.SMTP_PASSWORD
//     }
// });

// Exportation du service de messagerie
module.exports = transporter;
