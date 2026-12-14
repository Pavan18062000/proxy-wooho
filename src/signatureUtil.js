const crypto = require('crypto');


function rfc3986Encode(str) {
    return encodeURIComponent(str)
        .replace(/!/g, '%21')
        .replace(/'/g, '%27')
        .replace(/\(/g, '%28')
        .replace(/\)/g, '%29')
        .replace(/\*/g, '%2A');
}

function deepSort(value) {
    if (Array.isArray(value)) {
        return value.map(deepSort);
    }
    if (value !== null && typeof value === 'object') {
        const sorted = {};
        for (const key of Object.keys(value).sort()) {
            sorted[key] = deepSort(value[key]);
        }
        return sorted;
    }
    return value;
}

function generateSignature(
    method,
    url,
    requestBody,
    clientSecret
) {
    if (!clientSecret) {
        throw new Error('Signature generation failed: clientSecret is required');
    }

    const upperMethod = String(method || '').toUpperCase();
    let normalizedUrl = String(url || '');

    const qIndex = normalizedUrl.indexOf('?');
    if (qIndex !== -1) {
        const baseUrl = normalizedUrl.slice(0, qIndex);
        const query = normalizedUrl.slice(qIndex + 1);

        const paramMap = new Map();
        for (const param of query.split('&')) {
            if (!param) continue;
            const kv = param.split('=');
            if (kv.length === 2) {
                paramMap.set(kv[0], kv[1]);
            }
        }

        const sortedKeys = Array.from(paramMap.keys()).sort();
        const sortedQuery = sortedKeys
            .map((key) => `${key}=${paramMap.get(key)}`)
            .join('&');

        normalizedUrl = sortedQuery ? `${baseUrl}?${sortedQuery}` : baseUrl;
    }

    const encodedUrl = rfc3986Encode(normalizedUrl);
    let baseString = `${upperMethod}&${encodedUrl}`;

    if (
        requestBody !== null &&
        requestBody !== undefined &&
        String(requestBody).trim() !== '' &&
        upperMethod !== 'GET'
    ) {
        // const parsed = JSON.parse(String(requestBody).trim());
        const parsed = typeof requestBody === 'string'? JSON.parse(requestBody) : requestBody;
        const sortedCompactJson = JSON.stringify(deepSort(parsed));
        const encodedBody = rfc3986Encode(sortedCompactJson);
        baseString = `${baseString}&${encodedBody}`;
    }

    return crypto
        .createHmac('sha512', Buffer.from(clientSecret, 'utf8'))
        .update(Buffer.from(baseString, 'utf8'))
        .digest('hex');
}

module.exports = {
    generateSignature,
    deepSort,
    rfc3986Encode,
};
