const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    projectTitle: { type: String, required: true },
    description: { type: String, default: "" },
    hourlyRate: { type: Number, default: 0 },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    freelancerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: ["pending", "active", "rejected", "completed"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);