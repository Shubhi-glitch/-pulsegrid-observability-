require("dotenv").config({ quiet: true });
const crypto = require("crypto");

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  for (const name of ["JWT_SECRET", "MONGO_URI", "ADMIN_PASSWORD"]) {
    if (!process.env[name]) throw new Error(`${name} must be set in production`);
  }
}

module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/pulsegrid",
  // Without a configured secret, development uses a random one: logins simply reset on restart.
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex"),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  adminEmail: process.env.ADMIN_EMAIL || "admin@pulsegrid.io",
  adminPassword: process.env.ADMIN_PASSWORD || "admin123",
};
