const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["freelancer", "client"], default: "freelancer" },
    skills: { type: [String], default: [] },
    bio: { type: String, default: "" },
    hourlyRate: { type: Number, default: 0 },
    avatar: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);