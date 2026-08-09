const mongoose = require("mongoose");
const Finding = require("../models/Finding");
const Target = require("../models/Target");
const Program = require("../models/Program");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");

const getFindings = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const { severity, status, targetId, programId, search } = req.query;
      let findings = [...memDb.findings];

      if (severity) findings = findings.filter(f => f.severity === severity);
      if (status) findings = findings.filter(f => f.status === status);
      if (targetId) findings = findings.filter(f => f.targetId === targetId);
      if (programId) findings = findings.filter(f => f.programId === programId);

      if (search) {
        const s = search.toLowerCase();
        findings = findings.filter(
          f =>
            f.title.toLowerCase().includes(s) ||
            (f.description && f.description.toLowerCase().includes(s)) ||
            (f.affectedEndpoint && f.affectedEndpoint.toLowerCase().includes(s))
        );
      }

      // Populate targetId and programId
      const populated = findings.map(f => {
        const target = memDb.targets.find(t => t._id === f.targetId);
        const program = memDb.programs.find(p => p._id === f.programId);
        return {
          ...f,
          targetId: target ? { _id: target._id, domain: target.domain, type: target.type } : f.targetId,
          programId: program ? { _id: program._id, name: program.name, company: program.company } : f.programId,
        };
      });

      populated.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.status(200).json(populated);
    }

    const { severity, status, targetId, programId, search } = req.query;
    let query = {};

    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (targetId) query.targetId = targetId;
    if (programId) query.programId = programId;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { affectedEndpoint: { $regex: search, $options: "i" } },
      ];
    }

    const findings = await Finding.find(query)
      .populate("targetId", "domain type")
      .populate("programId", "name company")
      .sort({ createdAt: -1 });

    res.status(200).json(findings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getFindingById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const finding = memDb.findings.find(f => f._id === req.params.id);
      if (!finding) {
        return res.status(404).json({ message: "Finding not found" });
      }

      const target = memDb.targets.find(t => t._id === finding.targetId);
      const program = memDb.programs.find(p => p._id === finding.programId);

      const populated = {
        ...finding,
        targetId: target ? { _id: target._id, domain: target.domain, type: target.type } : finding.targetId,
        programId: program ? { _id: program._id, name: program.name, company: program.company } : finding.programId,
      };

      return res.status(200).json(populated);
    }

    const finding = await Finding.findById(req.params.id)
      .populate("targetId", "domain type")
      .populate("programId", "name company");

    if (!finding) {
      return res.status(404).json({ message: "Finding not found" });
    }

    res.status(200).json(finding);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createFinding = async (req, res) => {
  try {
    const {
      title,
      targetId,
      programId,
      severity,
      description,
      impact,
      evidence,
      affectedEndpoint,
      reproductionSteps,
      remediation,
      status,
    } = req.body;

    if (!title || !targetId || !programId || !severity || !description) {
      return res.status(400).json({ message: "Missing required finding fields" });
    }

    if (mongoose.connection.readyState !== 1) {
      const target = memDb.targets.find(t => t._id === targetId);
      if (!target) {
        return res.status(404).json({ message: "Target not found" });
      }

      const newFinding = {
        _id: "f_" + Math.random().toString(36).substr(2, 9),
        title,
        targetId,
        programId,
        severity,
        description,
        impact: impact || "",
        evidence: evidence || "",
        affectedEndpoint: affectedEndpoint || "",
        reproductionSteps: reproductionSteps || "",
        remediation: remediation || "",
        status: status || "Draft",
        createdAt: new Date(),
      };

      memDb.findings.push(newFinding);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "finding_created",
        programId,
        targetId,
        userId: req.user ? req.user._id : null,
        description: `New ${newFinding.severity}-severity finding created in-memory: "${newFinding.title}" on target "${target.domain}".`,
        timestamp: new Date(),
      });

      return res.status(201).json(newFinding);
    }

    const target = await Target.findById(targetId);
    if (!target) {
      return res.status(404).json({ message: "Target not found" });
    }

    const finding = await Finding.create({
      title,
      targetId,
      programId,
      severity,
      description,
      impact,
      evidence,
      affectedEndpoint,
      reproductionSteps,
      remediation,
      status: status || "Draft",
    });

    await ActivityLog.create({
      eventType: "finding_created",
      programId: finding.programId,
      targetId: finding.targetId,
      userId: req.user ? req.user._id : null,
      description: `New ${finding.severity}-severity finding created: "${finding.title}" on target "${target.domain}".`,
    });

    res.status(201).json(finding);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateFinding = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.findings.findIndex(f => f._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Finding not found" });
      }

      const updated = {
        ...memDb.findings[idx],
        ...req.body,
        updatedAt: new Date(),
      };

      memDb.findings[idx] = updated;

      const target = memDb.targets.find(t => t._id === updated.targetId);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "finding_updated",
        programId: updated.programId,
        targetId: updated.targetId,
        userId: req.user ? req.user._id : null,
        description: `Finding "${updated.title}" status changed to ${updated.status} in-memory.`,
        timestamp: new Date(),
      });

      const populated = {
        ...updated,
        targetId: target ? { _id: target._id, domain: target.domain } : updated.targetId,
      };

      return res.status(200).json(populated);
    }

    const finding = await Finding.findById(req.params.id);
    if (!finding) {
      return res.status(404).json({ message: "Finding not found" });
    }

    const updatedFinding = await Finding.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("targetId", "domain")
      .populate("programId", "name");

    await ActivityLog.create({
      eventType: "finding_updated",
      programId: updatedFinding.programId._id,
      targetId: updatedFinding.targetId._id,
      userId: req.user ? req.user._id : null,
      description: `Finding "${updatedFinding.title}" status changed to ${updatedFinding.status}.`,
    });

    res.status(200).json(updatedFinding);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteFinding = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.findings.findIndex(f => f._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Finding not found" });
      }

      const finding = memDb.findings[idx];
      memDb.findings.splice(idx, 1);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "finding_deleted",
        programId: finding.programId,
        targetId: finding.targetId,
        userId: req.user ? req.user._id : null,
        description: `Finding "${finding.title}" was deleted in-memory.`,
        timestamp: new Date(),
      });

      return res.status(200).json({ message: "Finding deleted successfully", id: req.params.id });
    }

    const finding = await Finding.findById(req.params.id);
    if (!finding) {
      return res.status(404).json({ message: "Finding not found" });
    }

    await Finding.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      eventType: "finding_deleted",
      programId: finding.programId,
      targetId: finding.targetId,
      userId: req.user ? req.user._id : null,
      description: `Finding "${finding.title}" was deleted.`,
    });

    res.status(200).json({ message: "Finding deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getFindings,
  getFindingById,
  createFinding,
  updateFinding,
  deleteFinding,
};
