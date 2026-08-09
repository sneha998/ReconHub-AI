const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    findingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Finding",
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Target",
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
    },
    vulnerabilityType: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      required: true,
    },
    reportContent: {
      type: String,
      required: true,
    },
    isAIGenerated: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Archived"],
      default: "Draft",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Report", reportSchema);
