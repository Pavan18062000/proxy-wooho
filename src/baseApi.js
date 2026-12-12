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
   
    return proxyRequest(req, res,req.headers["clientsecret"]);
});

module.exports = router;
