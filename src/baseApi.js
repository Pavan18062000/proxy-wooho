const express = require("express");
const router = express.Router();

const {
  getAuthorizationCode,
  getBearerToken,
} = require("./woohooAuth");
const {  proxyRequest } = require("./woohoApi");


//Auth api

router.post("/rest/oauth2/verify", getAuthorizationCode);
router.post("/rest/oauth2/token", getBearerToken);

//Categories api
router.all("/rest/v3/*path", (req, res) => {
    console.log(req.headers);
    return proxyRequest(req, res,  req.headers.clientSecret);
});

module.exports = router;
