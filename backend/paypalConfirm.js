const db = require("./db");
const getPayPalOrder = require("./paypalOrder");
const capturePayPalOrder = require("./paypalCapture");
const notifyDonation = require("./donationNotification");

module.exports = async function (req, res) {
    try {
        const isLive = process.env.PAYPAL_MODE === "live";
        if (!["sandbox", "live"].includes(process.env.PAYPAL_MODE)) {
            return res.status(503).json({
                message: "Confirmation PayPal en phase de test."
            });
        }

        const { orderId } = req.body || {};

        if (typeof orderId !== "string" ||
            !/^[A-Z0-9]{1,64}$/.test(orderId)) {
            return res.status(400).json({
                message: "Commande PayPal invalide."
            });
        }

        const [rows] = await db.execute(
            `SELECT * FROM donations
             WHERE provider_reference = ?
             AND payment_processor = 'paypal'
             AND is_test = ${isLive ? 0 : 1}`,
            [orderId]
        );

        const donation = rows[0];

        if (!donation) {
            return res.status(404).json({
                message: "Don introuvable."
            });
        }

        if (donation.status === "paid") {
            return res.json({
                message: "Don déjà confirmé."
            });
        }

        if (donation.status !== "pending") {
            return res.status(409).json({
                message: "Don non disponible."
            });
        }

        let order = await getPayPalOrder(orderId);

        function verifyOrder(data) {
            const unit = data.purchase_units?.[0];

            if (isLive && (
                !process.env.PAYPAL_LIVE_MERCHANT_ID ||
                unit?.payee?.merchant_id !==
                    process.env.PAYPAL_LIVE_MERCHANT_ID
            )) {
                throw new Error("Beneficiaire PayPal incorrect.");
            }


            if (
                data.id !== orderId ||
                data.purchase_units?.length !== 1 ||
                unit?.reference_id !== String(donation.id) ||
                unit?.amount?.value !==
                    (donation.amount_cents / 100).toFixed(2) ||
                unit?.amount?.currency_code !== donation.currency
            ) {
                throw new Error("Commande non conforme.");
            }
        }

        verifyOrder(order);

        if (order.status === "APPROVED") {
            try {
                await capturePayPalOrder(orderId);
            } catch (error) {
                console.error(error.message);
            }

            order = await getPayPalOrder(orderId);
        }

        verifyOrder(order);

        const captures =
            order.purchase_units[0].payments?.captures;

        const capture = captures?.[0];

        if (
            order.status !== "COMPLETED" ||
            captures?.length !== 1 ||
            capture?.status !== "COMPLETED" ||
            !capture?.id ||
            capture.amount?.value !==
                (donation.amount_cents / 100).toFixed(2) ||
            capture.amount?.currency_code !== donation.currency
        ) {
            return res.status(409).json({
                message: "Paiement non confirmé."
            });
        }

        const [result] = await db.execute(
            `UPDATE donations
             SET status = 'paid',
                 payment_id = ?,
                 paid_at = NOW()
             WHERE id = ?
             AND status = 'pending'
             AND payment_processor = 'paypal'
             AND is_test = ${isLive ? 0 : 1}`,
            [capture.id, donation.id]
        );

        if (result.affectedRows === 1) {
            try {
                await notifyDonation(orderId, isLive, "paypal");
            } catch (error) {
                console.error(error.message);
            }
        } else {
            const [current] = await db.execute(
                "SELECT status FROM donations WHERE id = ?",
                [donation.id]
            );

            if (current[0]?.status !== "paid") {
                return res.status(409).json({
                    message: "Confirmation indisponible."
                });
            }
        }

        return res.json({
            message: "Merci ! Votre don PayPal est confirmé."
        });

    } catch (error) {
        console.error("Erreur PayPal :", error.message);

        return res.status(500).json({
            message: "Impossible de confirmer le paiement."
        });
    }
};
