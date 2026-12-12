const stripe = require("./stripe");
const db = require("./db");

async function stripeWebhook(req, res) {
    let event;

    const configurations = [
        [process.env.STRIPE_WEBHOOK_SECRET, false],
        [process.env.STRIPE_WEBHOOK_LIVE_SECRET, true]
    ];

    for (const [secret, live] of configurations) {
        if (!secret) continue;

        try {
            const verified = stripe.webhooks.constructEvent(
                req.body,
                req.headers["stripe-signature"],
                secret
            );

            if (verified.livemode === live) {
                event = verified;
                break;
            }
        } catch (error) {
            continue;
        }
    }

    if (!event) {
        console.error("Signature Stripe invalide");
        return res.status(400).send("Webhook invalide");
    }

    try {
        const session = event.data.object;
        const isLive = event.livemode === true;

        if (event.type === "checkout.session.completed") {
            if (session.payment_status !== "paid") {
                return res.sendStatus(200);
            }

            const [result] = await db.execute(
                `UPDATE donations
                 SET status = 'paid',
                     payment_id = ?,
                     paid_at = NOW()
                 WHERE provider_reference = ?
                   AND payment_processor = 'stripe'
                   AND status = 'pending'
                   AND is_test = ${isLive ? 0 : 1}
                   AND amount_cents = ?
                   AND currency = ?`,
                [
                    session.payment_intent,
                    session.id,
                    session.amount_total,
                    session.currency.toUpperCase()
                ]
            );

            if (result.affectedRows === 1) {
                console.log(isLive ? "Paiement Stripe reel confirme" : "Paiement Stripe test confirme");
                await require("./donationNotification")(session.id, isLive);
            }
        }

        if (event.type === "checkout.session.expired") {
            await db.execute(
                `UPDATE donations
                 SET status = 'failed'
                 WHERE provider_reference = ?
                   AND payment_processor = 'stripe'
                   AND is_test = ${isLive ? 0 : 1}
                   AND status = 'pending'`,
                [session.id]
            );
        }

        return res.sendStatus(200);

    } catch (error) {
        console.error("Erreur webhook Stripe :", error.message);
        return res.sendStatus(500);
    }
}

module.exports = stripeWebhook;
