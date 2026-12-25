const db = require("./db");
const transporter = require("./mailer");

async function notifyDonation(sessionId, isLive, processor = "stripe") {
    if (!["stripe", "paypal"].includes(processor)) {
        throw new Error("Moyen de paiement invalide");
    }

    const paymentLabel = processor === "paypal"
        ? "PayPal"
        : "Carte bancaire Stripe";

    if (typeof isLive !== "boolean") {
        throw new Error("Mode de paiement invalide");
    }
    const prefix = isLive ? "" : "[TEST] ";
    const notice = isLive ? "" : "Aucun don reel encaisse.";
    const [rows] = await db.execute(
        `SELECT d.id, d.amount_cents, d.currency,
                p.first_name, p.last_name, p.email
         FROM donations d
         JOIN donors p ON p.id = d.donor_id
         WHERE d.provider_reference = ?
           AND d.payment_processor = ?
           AND d.status = 'paid'
           AND d.is_test = ${isLive ? 0 : 1}`,
        [sessionId, processor]
    );

    if (!rows.length) return;

    const don = rows[0];
    const nom = `${don.first_name} ${don.last_name}`;
    const montant = (don.amount_cents / 100).toFixed(2) + " EUR";

    const messages = [
        {
            from: process.env.MAIL_FROM,
            to: "info@actionmephi.fr",
            subject: prefix + "Nouveau don - ACTION MEPHI",
            text: `Nouveau paiement ${isLive ? "reel" : "de test"} confirme.

Donateur : ${nom}
Email : ${don.email}
Montant : ${montant}
Paiement : ${paymentLabel}
Reference : ${don.id}

${notice}`
        }
    ];

    if (don.email) {
        messages.push({
            from: process.env.MAIL_FROM,
            to: don.email,
            subject: prefix + "Merci pour votre don - ACTION MEPHI",
            text: `Bonjour ${nom},

Merci pour votre soutien a ACTION MEPHI.

Montant du paiement : ${montant}
Moyen de paiement : ${paymentLabel}
Statut : Paiement confirme.

${notice}

Cordialement,
L'equipe ACTION MEPHI
https://actionmephi.fr`
        });
    }

    const results = await Promise.allSettled(
        messages.map(message => transporter.sendMail(message))
    );

    results.forEach(result => {
        if (result.status === "fulfilled") {
            console.log("Notification de don envoyee");
        } else {
            console.error("Echec notification de don");
        }
    });
}

module.exports = notifyDonation;
