const mongoose = require("mongoose");
const Program = require("../models/Program");
const Target = require("../models/Target");
const Finding = require("../models/Finding");
const Report = require("../models/Report");
const memDb = require("../db/memDb");

const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const query = q.trim();
    const results = {
      programs: [],
      assets: [],
      findings: [],
      reports: [],
    };

    if (mongoose.connection.readyState !== 1) {
      results.programs = memDb.programs
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.company.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 10)
        .map((p) => ({
          _id: p._id,
          name: p.name,
          company: p.company,
          platform: p.platform,
          type: "program",
        }));

      results.assets = memDb.targets
        .filter((t) => t.domain.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 10)
        .map((t) => ({
          _id: t._id,
          domain: t.domain,
          type: t.type,
          programId: t.programId,
          type: "asset",
        }));

      results.findings = memDb.findings
        .filter(
          (f) =>
            f.title.toLowerCase().includes(query.toLowerCase()) ||
            (f.description && f.description.toLowerCase().includes(query.toLowerCase()))
        )
        .slice(0, 10)
        .map((f) => ({
          _id: f._id,
          title: f.title,
          severity: f.severity,
          programId: f.programId,
          type: "finding",
        }));

      results.reports = memDb.reports
        .filter((r) => r.title.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 10)
        .map((r) => ({
          _id: r._id,
          title: r.title,
          status: r.status,
          programId: r.programId,
          type: "report",
        }));

      return res.status(200).json({ success: true, data: results });
    }

    const programMatches = await Program.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { company: { $regex: query, $options: "i" } },
      ],
    })
      .limit(10)
      .select("_id name company platform");

    const assetMatches = await Target.find({
      domain: { $regex: query, $options: "i" },
    })
      .limit(10)
      .select("_id domain type programId");

    const findingMatches = await Finding.find({
      $or: [
        { title: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
    })
      .limit(10)
      .select("_id title severity programId");

    const reportMatches = await Report.find({
      title: { $regex: query, $options: "i" },
    })
      .limit(10)
      .select("_id title status programId");

    results.programs = programMatches.map((p) => ({ ...p.toObject(), type: "program" }));
    results.assets = assetMatches.map((a) => ({ ...a.toObject(), type: "asset" }));
    results.findings = findingMatches.map((f) => ({ ...f.toObject(), type: "finding" }));
    results.reports = reportMatches.map((r) => ({ ...r.toObject(), type: "report" }));

    res.status(200).json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { globalSearch };
