const mongoose = require("mongoose");

const reconRecordSchema = new mongoose.Schema(
  {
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
    value: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      default: "Subdomain",
    },
    source: {
      type: String,
      default: "Uploaded",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ReconRecord", reconRecordSchema);
