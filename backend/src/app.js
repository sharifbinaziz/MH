const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const app = express();

app.use(
  cors({
    origin: [
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
      "null", // page opened from file://
      "https://mentors-hub-nine.vercel.app",
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use("/api", routes);

// Serve the built frontend (../../dist) so everything runs on one address
const path = require("path");
const fs = require("fs");
const distDir = path.join(__dirname, "../../dist");
if (fs.existsSync(path.join(distDir, "index.html"))) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distDir, "index.html"));
  });
}

module.exports = app;
