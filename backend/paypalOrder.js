const { BASE_URL, getAccessToken } = require("./paypal");

async function getPayPalOrder(orderId) {
    if (
        typeof orderId !== "string" ||
        !/^[A-Z0-9]{1,64}$/.test(orderId)
    ) {
        throw new Error("Identifiant PayPal invalide.");
    }

    const token = await getAccessToken();

    const response = await fetch(
        `${BASE_URL}/v2/checkout/orders/${orderId}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            `Erreur commande PayPal : ${response.status}`
        );
    }

    return data;
}

module.exports = getPayPalOrder;
