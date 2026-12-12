const stripe = require("./stripe");

async function createStripeCheckout({
    donationId,
    amountCents,
    email
}) {
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        allowed_payment_method_types: ["card"],
        customer_email: email,

        line_items: [{
            price_data: {
                currency: "eur",
                product_data: {
                    name: "Don ACTION MEPHI"
                },
                unit_amount: amountCents
            },
            quantity: 1
        }],

        client_reference_id: String(donationId),

        metadata: {
            donation_id: String(donationId)
        },

        success_url: process.env.FRONTEND_URL +
            "/?payment=success&session_id={CHECKOUT_SESSION_ID}",

        cancel_url: process.env.FRONTEND_URL +
            "/?payment=cancelled"

    }, {
        idempotencyKey: "donation-" + donationId
    });

    return session;
}

module.exports = createStripeCheckout;
