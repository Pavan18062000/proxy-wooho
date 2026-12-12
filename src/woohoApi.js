
const axios = require("axios");
const { generateSignature } = require("./signatureUtil");

const proxyRequest = async (req, res, clientSecret) => {
    try {

        // Build target URL
        const path = req.originalUrl;
        const targetUrl = new URL(path, req.baseOAuthUrl).toString();

        const method = req.method.toUpperCase();

        // GET requests should not contain a request body
        const body = method !== "GET" &&
            req.body &&
            Object.keys(req.body).length > 0
                ? req.body
                : undefined;

        // Client date
        const dateAtClient = new Date().toISOString();

        // Authorization header
        // const authorizationHeader = req.headers.authorization;

        const authorizationHeader = req.headers.authorization;

        const formattedAuthorization = authorizationHeader
        ? authorizationHeader.startsWith("Bearer ")
        ? authorizationHeader
        : `Bearer ${authorizationHeader}`
        : undefined;

        // Generate signature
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
        console.log("Authorization :", formattedAuthorization);
        console.log("Signature     :", signature);
        console.log("========================================");

        // Forward request to Woohoo
        const response = await axios({
            method,
            url: targetUrl,
            ...(body !== undefined ? { data: body } : {}),
            headers: {
                "Content-Type": "application/json",
                "Accept": "*/*",
                ...(authorizationHeader
                    ? { "Authorization": formattedAuthorization }
                    : {}),
                "dateAtClient": dateAtClient,
                "signature": signature
            },
            validateStatus: () => true
        });

        console.log("Woohoo Response Status:", response.status);
        console.log("Woohoo Response Data:", response.data);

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
