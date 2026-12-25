const { BASE_URL, getAccessToken } = require("./paypal");

async function createPayPalCheckout({ donationId, amountCents }) {
    const token = await getAccessToken();

    const response = await fetch(
        `${BASE_URL}/v2/checkout/orders`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                "PayPal-Request-Id": `donation-${donationId}`
            },
            body: JSON.stringify({
                intent: "CAPTURE",
                purchase_units: [{
                    reference_id: String(donationId),
                    description: "Don ACTION MEPHI",
                    amount: {
                        currency_code: "EUR",
                        value: (amountCents / 100).toFixed(2)
                    }
                }],
                payment_source: {
                    paypal: {
                        experience_context: {
                            brand_name: "ACTION MEPHI",
                            user_action: "PAY_NOW",
                            return_url: process.env.FRONTEND_URL + "/?paypal=success",
                            cancel_url: process.env.FRONTEND_URL + "/?paypal=cancelled"
                        }
                    }
                }
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(`Erreur PayPal : ${response.status}`);
    }

    const approval = data.links?.find(
        link => ["approve", "payer-action"].includes(link.rel)
    );

    if (!approval) {
        throw new Error("Lien de paiement PayPal introuvable.");
    }

    return {
        id: data.id,
        checkoutUrl: approval.href
    };
}

module.exports = createPayPalCheckout;
