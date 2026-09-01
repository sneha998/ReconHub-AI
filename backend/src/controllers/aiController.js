const ai = require("../services/aiService");
const mongoose = require("mongoose");
const ReconRecord = require("../models/ReconRecord");
const Finding = require("../models/Finding");
const Program = require("../models/Program");
const Target = require("../models/Target");
const memDb = require("../db/memDb");

const getAssetsForProgram = async (programId) => {
  if (mongoose.connection.readyState === 1) {
    const records = await ReconRecord.find({ programId }).limit(200);
    return records;
  }
  return memDb.reconRecords.filter((r) => r.programId === programId);
};

const summarize = async (req, res) => {
  try {
    const { programId, technologies } = req.body;
    if (!programId) return res.status(400).json({ message: "programId is required" });
    const assets = await getAssetsForProgram(programId);
    const summary = await ai.summarizeRecon({ assets, technologies: technologies || [] });
    res.status(200).json({ success: true, data: { summary, count: assets.length }, source: "deterministic" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const prioritize = async (req, res) => {
  try {
    const { programId } = req.body;
    if (!programId) return res.status(400).json({ message: "programId is required" });
    const assets = await getAssetsForProgram(programId);
    const result = await ai.prioritizeAssets(assets);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const summarizeFinding = async (req, res) => {
  try {
    const { findingId } = req.body;
    if (!findingId) return res.status(400).json({ message: "findingId is required" });
    let finding = null;
    if (mongoose.connection.readyState === 1) {
      finding = await Finding.findById(findingId).populate("targetId").populate("programId");
    } else {
      finding = memDb.findings.find((f) => f._id === findingId);
    }
    if (!finding) return res.status(404).json({ message: "Finding not found" });
    const summary = await ai.summarizeFinding(finding);
    res.status(200).json({ success: true, data: { summary } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const explainImpact = async (req, res) => {
  try {
    const { findingId } = req.body;
    if (!findingId) return res.status(400).json({ message: "findingId is required" });
    let finding = null;
    if (mongoose.connection.readyState === 1) {
      finding = await Finding.findById(findingId);
    } else {
      finding = memDb.findings.find((f) => f._id === findingId);
    }
    if (!finding) return res.status(404).json({ message: "Finding not found" });
    const impact = await ai.explainImpact(finding);
    res.status(200).json({ success: true, data: { impact } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const suggestRemediation = async (req, res) => {
  try {
    const { findingId } = req.body;
    if (!findingId) return res.status(400).json({ message: "findingId is required" });
    let finding = null;
    if (mongoose.connection.readyState === 1) {
      finding = await Finding.findById(findingId);
    } else {
      finding = memDb.findings.find((f) => f._id === findingId);
    }
    if (!finding) return res.status(404).json({ message: "Finding not found" });
    const remediation = await ai.suggestRemediation(finding);
    res.status(200).json({ success: true, data: { remediation } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { summarize, prioritize, summarizeFinding, explainImpact, suggestRemediation };