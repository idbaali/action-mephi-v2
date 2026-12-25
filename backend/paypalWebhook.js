const { BASE_URL, getAccessToken } = require("./paypal");
const confirmDonation = require("./paypalConfirm");

module.exports = async function (req, res) {
    try {
        if (process.env.PAYPAL_MODE !== "live") {
            return res.sendStatus(503);
        }

        const webhookId = process.env.PAYPAL_LIVE_WEBHOOK_ID;

        if (!webhookId) {
            return res.sendStatus(503);
        }

        const verification = {
            auth_algo: req.get("paypal-auth-algo"),
            cert_url: req.get("paypal-cert-url"),
            transmission_id: req.get("paypal-transmission-id"),
            transmission_sig: req.get("paypal-transmission-sig"),
            transmission_time: req.get("paypal-transmission-time"),
            webhook_id: webhookId,
            webhook_event: req.body
        };

        if (Object.values(verification).some(v => !v)) {
            return res.sendStatus(400);
        }

        const token = await getAccessToken();

        const response = await fetch(
            BASE_URL + "/v1/notifications/verify-webhook-signature",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(verification)
            }
        );

        if (!response.ok) {
            return res.sendStatus(503);
        }

        const result = await response.json();

        if (result.verification_status !== "SUCCESS") {
            return res.sendStatus(400);
        }

        const event = req.body;
        let orderId;

        if (event.event_type === "CHECKOUT.ORDER.APPROVED") {
            orderId = event.resource?.id;
        } else if (
            event.event_type === "PAYMENT.CAPTURE.COMPLETED"
        ) {
            orderId = event.resource?.supplementary_data
                ?.related_ids?.order_id;
        } else {
            return res.sendStatus(200);
        }

        if (!orderId) {
            return res.sendStatus(400);
        }

        let status = 200;

        await confirmDonation(
            { body: { orderId } },
            {
                status(code) {
                    status = code;
                    return this;
                },
                json() {
                    return this;
                }
            }
        );

        if (status !== 200) {
            return res.sendStatus(503);
        }

        console.log("Webhook PayPal traite :", event.event_type);

        return res.sendStatus(200);

    } catch (error) {
        console.error("Erreur Webhook PayPal :", error.message);
        return res.sendStatus(503);
    }
};
