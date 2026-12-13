require("dotenv").config();
const express = require("express");

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  req.baseOAuthUrl = process.env.PROD_BASE_URL;
  next();
});

console.log("URL-SET : "+ req.baseOAuthUrl = process.env.PROD_BASE_URL);

app.use("/", require("./src/baseApi"));

const PORT = process.env.PROD_PORT;

const server = app.listen(PORT, () => {
  console.log(`PROD Server running on http://localhost:${PORT}`);
});

server.on("error", (err) => {
  console.error("PROD Server Error:", err);
});
