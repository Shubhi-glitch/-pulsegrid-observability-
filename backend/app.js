const cors = require("cors");
const express = require("express");
const { clientOrigin } = require("./config");
const auth = require("./middleware/auth");

/** Builds the HTTP API around a running monitor. */
module.exports = function createApp(monitor) {
  const app = express();
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json());

  app.get("/", (req, res) => res.json({ status: "PulseGrid API running", version: "1.1.0" }));
  app.use("/api/auth", require("./routes/auth"));
  app.use("/api/metrics", require("./routes/metrics"));

  app.get("/api/settings", auth, (req, res) => res.json(monitor.settings));
  app.put("/api/settings", auth, (req, res) => {
    try {
      res.json(monitor.updateSettings(req.body));
    } catch (err) {
      if (!(err instanceof RangeError)) throw err;
      res.status(400).json({ message: err.message });
    }
  });

  app.use((req, res) => res.status(404).json({ message: "Route not found" }));
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ message: err.status ? err.message : "Internal server error" });
  });
  return app;
};
