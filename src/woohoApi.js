const axios = require("axios");
const { generateSignature } = require("./signatureUtil");

const proxyRequest = async (req, res, clientSecret) => {
    console.log(clientSecret)
    try {

        const path = req.originalUrl;

        const targetUrl = `${req.baseOAuthUrl}${path}`;

        const method = req.method.toUpperCase();

        const body = req.body && Object.keys(req.body).length
            ? req.body
            : undefined;

        const dateAtClient = new Date()
            .toISOString()
            .replace(/\.(\d{3})Z$/, ".$1Z");

        const authorizationHeader = req.headers.authorization;

        const signature = generateSignature(
            method,
            targetUrl,
            body,
            clientSecret
        );

        console.log("\n========================================");
        console.log("WOOHOO REQUEST");
        console.log("========================================");
        console.log("Method        :", method);
        console.log("Target URL    :", targetUrl);
        console.log("DateAtClient  :", dateAtClient);
        console.log("Authorization :", authorizationHeader);
        console.log("Signature     :", signature);
        console.log("========================================");

        const response = await axios({
            method: method,
            url: targetUrl,
            data: body,
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Authorization": authorizationHeader,
                "dateAtClient": dateAtClient,
                "signature": signature
            },
            validateStatus: () => true
        });

        return res
            .status(response.status)
            .type("application/json")
            .send(response.data);

    } catch (error) {

        console.error(
            "Woohoo Proxy Error:",
            error.response?.data || error.message
        );

        return res.status(error.response?.status || 500).json(
            error.response?.data || {
                error: true,
                message: error.message
            }
        );
    }
};

module.exports = { proxyRequest };
