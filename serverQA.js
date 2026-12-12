require("dotenv").config();
const express = require("express");

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  req.baseOAuthUrl = process.env.QA_BASE_URL;
  next();
});

app.use("/", require("./src/baseApi"));

const PORT = process.env.QA_PORT;

const server = app.listen(PORT, () => {
  console.log(`QA Server running on http://localhost:${PORT}`);
});

server.on("error", (err) => {
  console.error("QA Server Error:", err);
});