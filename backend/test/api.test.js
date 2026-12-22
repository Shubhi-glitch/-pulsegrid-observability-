const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const config = require("../config");
const createApp = require("../app");
const { Monitor } = require("../monitor");
const User = require("../models/User");

let server, base;
const token = jwt.sign({ email: "admin@example.com" }, config.jwtSecret);
const call = (path, method, body, auth) =>
  fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(auth && { Authorization: `Bearer ${auth}` }) },
    body: body && JSON.stringify(body),
  });

test.before(async () => {
  server = createApp(new Monitor({ store: {}, emit() {} })).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

test("passwords are hashed and can be checked", async () => {
  const user = new User({ email: "a@example.com", password: "s3cret-pass" });
  await user.hashPassword();
  assert.notEqual(user.password, "s3cret-pass");
  assert.equal(await user.comparePassword("s3cret-pass"), true);
  assert.equal(await user.comparePassword("wrong"), false);
});

test("settings need a valid token", async () => {
  assert.equal((await call("/api/settings", "GET")).status, 401);
  assert.equal((await call("/api/settings", "GET", null, "junk")).status, 401);
});

test("settings can be read, changed and validated", async () => {
  const saved = await call("/api/settings", "PUT", { threshold: 70, intervalSeconds: 5 }, token);
  assert.deepEqual(await saved.json(), { threshold: 70, intervalSeconds: 5 });
  assert.equal((await call("/api/settings", "PUT", { threshold: 5 }, token)).status, 400);
});

test("login refuses query objects", async () => {
  const res = await call("/api/auth/login", "POST", { email: { $ne: null }, password: { $ne: null } });
  assert.equal(res.status, 400);
});
