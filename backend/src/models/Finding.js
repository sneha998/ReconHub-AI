const mongoose = require("mongoose");

const findingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Target",
      required: true,
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low", "Informational"],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    impact: {
      type: String,
    },
    evidence: {
      type: String, // raw evidence, URL, or pasted output
    },
    affectedEndpoint: {
      type: String,
    },
    reproductionSteps: {
      type: String,
    },
    reremediation: {
      type: String, // Note: the prompt spelled this "remediation" but wait, let's name it "remediation".
    },
    remediation: {
      type: String,
    },
    status: {
      type: String,
      enum: ["Draft", "Open", "Reported", "Resolved", "Closed"],
      default: "Draft",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Finding", findingSchema);
