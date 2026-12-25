const { BASE_URL, getAccessToken } = require("./paypal");

async function capturePayPalOrder(orderId) {
    if (!orderId || !/^[A-Z0-9]+$/.test(orderId)) {
        throw new Error("Identifiant PayPal invalide.");
    }

    const token = await getAccessToken();

    const response = await fetch(
        `${BASE_URL}/v2/checkout/orders/${orderId}/capture`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                "PayPal-Request-Id": `capture-${orderId}`
            },
            body: JSON.stringify({})
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            `Erreur capture PayPal : ${response.status}`
        );
    }

    return data;
}

module.exports = capturePayPalOrder;
