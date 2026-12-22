const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: "admin" },
  createdAt: { type: Date, default: Date.now },
});

// Passwords are only ever stored as bcrypt hashes.
userSchema.methods.hashPassword = async function () {
  if (this.isModified("password")) this.password = await bcrypt.hash(this.password, 10);
};

userSchema.pre("save", async function () {
  await this.hashPassword();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("User", userSchema);
