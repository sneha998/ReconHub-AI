const mongoose = require("mongoose");

const cveSchema = new mongoose.Schema(
  {
    cveId: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: "" },
    severity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL", "UNKNOWN"],
      default: "UNKNOWN",
    },
    cvssScore: { type: Number, default: null },
    published: { type: Date },
    modified: { type: Date },
    references: [{ type: String }],
    source: { type: String, default: "NVD" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CVE", cveSchema);