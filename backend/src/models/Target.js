const mongoose = require("mongoose");

const targetSchema = new mongoose.Schema(
  {
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    domain: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["Domain", "Subdomain", "IP", "URL", "API"],
      default: "Domain",
    },
    scope: {
      type: String,
      enum: ["In-Scope", "Out-of-Scope"],
      default: "In-Scope",
    },
    status: {
      type: String,
      enum: ["Active", "Monitored", "Archived"],
      default: "Active",
    },
    notes: {
      type: String,
      trim: true,
    },
    authorizationConfirmed: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Target", targetSchema);
