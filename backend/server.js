const http = require("http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const config = require("./config");
const createApp = require("./app");
const store = require("./store");
const { Monitor } = require("./monitor");
const User = require("./models/User");

let io;
const monitor = new Monitor({ store, emit: (event, payload) => io.emit(event, payload) });
const server = http.createServer(createApp(monitor));
io = new Server(server, { cors: { origin: config.clientOrigin } });

// Only signed-in clients may listen.
io.use((socket, next) => {
  try {
    socket.user = jwt.verify(socket.handshake.auth.token, config.jwtSecret);
    next();
  } catch {
    next(new Error("Authentication required"));
  }
});

async function seedAdmin() {
  const admin = await User.findOne({ email: config.adminEmail });
  if (!admin) {
    await User.create({ email: config.adminEmail, password: config.adminPassword });
    console.log(`Admin user created: ${config.adminEmail}`);
  } else if (!admin.password.startsWith("$2")) {
    // Earlier versions saved this password unhashed, which also made login impossible.
    admin.markModified("password");
    await admin.save();
  }
}

async function main() {
  await mongoose.connect(config.mongoUri);
  await seedAdmin();
  monitor.start();
  server.listen(config.port, () => console.log(`PulseGrid API listening on port ${config.port}`));
}

main().catch((err) => {
  console.error("Startup failed:", err.message);
  process.exit(1);
});
