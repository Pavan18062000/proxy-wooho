const axios = require("axios");

const getAuthorizationCode = async (req, res) => {
  try {
    const { clientId, username, password } = req.body;
    console.log(`${req.baseOAuthUrl}/oauth2/verify`);

    const response = await axios.post(
      `${req.baseOAuthUrl}/oauth2/verify`,
      
      { clientId, username, password },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return res.status(200).json(response.data);

  } catch (error) {
    console.error("Verify API Error:", error.response?.data || error.message);

    return res.status(error.response?.status || 500).json({
      message: "Authorization verification failed",
      error: error.response?.data || error.message,
    });
  }
};

const getBearerToken = async (req, res) => {
  try {
    const { clientId, clientSecret, authorizationCode } = req.body;

    const response = await axios.post(
      `${req.baseOAuthUrl}/oauth2/token`,
      { clientId, clientSecret, authorizationCode },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return res.status(200).json(response.data);

  } catch (error) {
    console.error("Token API Error:", error.response?.data || error.message);

    return res.status(error.response?.status || 500).json({
      message: "Token generation failed",
      error: error.response?.data || error.message,
    });
  }
};

module.exports = {
  getAuthorizationCode,
  getBearerToken,
};
