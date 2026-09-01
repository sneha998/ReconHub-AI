const mongoose = require("mongoose");
const Report = require("../models/Report");
const Finding = require("../models/Finding");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");
const reportService = require("../services/reportService");

const generateReport = async (req, res) => {
  try {
    const { findingId } = req.body;
    if (!findingId) {
      return res.status(400).json({ message: "findingId is required" });
    }

    let finding;
    let title = "";
    let targetDomain = "Unknown";
    let targetType = "Unknown";
    let programName = "Unknown";
    let targetId = null;
    let programId = null;

    if (mongoose.connection.readyState !== 1) {
      finding = memDb.findings.find(f => f._id === findingId);
      if (!finding) {
        return res.status(404).json({ message: "Finding not found" });
      }

      const target = memDb.targets.find(t => t._id === finding.targetId);
      const program = memDb.programs.find(p => p._id === finding.programId);

      title = `Vulnerability Report: ${finding.title}`;
      targetDomain = target ? target.domain : "Unknown";
      targetType = target ? target.type : "Unknown";
      programName = program ? program.name : "Unknown";
      targetId = target ? target._id : null;
      programId = program ? program._id : null;
    } else {
      finding = await Finding.findById(findingId)
        .populate("targetId", "domain type")
        .populate("programId", "name company");

      if (!finding) {
        return res.status(404).json({ message: "Finding not found" });
      }

      title = `Vulnerability Report: ${finding.title}`;
      targetDomain = finding.targetId ? finding.targetId.domain : "Unknown";
      targetType = finding.targetId ? finding.targetId.type : "Unknown";
      programName = finding.programId ? finding.programId.name : "Unknown";
      targetId = finding.targetId ? finding.targetId._id : null;
      programId = finding.programId ? finding.programId._id : null;
    }

    const { content: reportContent, isAIGenerated } = await reportService.generate(
      finding,
      programName,
      targetDomain,
      targetType
    );

    if (mongoose.connection.readyState !== 1) {
      const report = {
        _id: "rep_" + Math.random().toString(36).substr(2, 9),
        title,
        findingId: finding._id,
        targetId,
        programId,
        vulnerabilityType: finding.title,
        severity: finding.severity,
        reportContent,
        isAIGenerated,
        status: "Draft",
        createdAt: new Date(),
      };

      memDb.reports.push(report);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "report_generated",
        programId,
        targetId,
        userId: req.user ? req.user._id : null,
        description: `Vulnerability report generated for finding "${finding.title}" (${isAIGenerated ? "AI Generated" : "Template Generated"}).`,
        timestamp: new Date(),
      });

      return res.status(201).json(report);
    }

    const report = await Report.create({
      title,
      findingId: finding._id,
      targetId,
      programId,
      vulnerabilityType: finding.title,
      severity: finding.severity,
      reportContent,
      isAIGenerated,
      status: "Draft",
    });

    await ActivityLog.create({
      eventType: "report_generated",
      programId,
      targetId,
      userId: req.user ? req.user._id : null,
      description: `Vulnerability report generated for finding "${finding.title}" (${isAIGenerated ? "AI Generated" : "Template Generated"}).`,
    });

    res.status(201).json(report);
  } catch (error) {
    console.error("Generate report error:", error);
    res.status(500).json({ message: error.message });
  }
};

const getReports = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const reports = [...memDb.reports];
      // Populate targetId, programId, findingId
      const populated = reports.map(r => {
        const target = memDb.targets.find(t => t._id === r.targetId);
        const program = memDb.programs.find(p => p._id === r.programId);
        const finding = memDb.findings.find(f => f._id === r.findingId);
        return {
          ...r,
          targetId: target ? { _id: target._id, domain: target.domain, type: target.type } : r.targetId,
          programId: program ? { _id: program._id, name: program.name, company: program.company } : r.programId,
          findingId: finding ? { _id: finding._id, title: finding.title } : r.findingId,
        };
      });
      populated.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.status(200).json(populated);
    }

    const reports = await Report.find()
      .populate("targetId", "domain type")
      .populate("programId", "name company")
      .populate("findingId", "title")
      .sort({ createdAt: -1 });

    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getReportById = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const report = memDb.reports.find(r => r._id === req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      const target = memDb.targets.find(t => t._id === report.targetId);
      const program = memDb.programs.find(p => p._id === report.programId);
      const finding = memDb.findings.find(f => f._id === report.findingId);

      const populated = {
        ...report,
        targetId: target ? { _id: target._id, domain: target.domain, type: target.type } : report.targetId,
        programId: program ? { _id: program._id, name: program.name, company: program.company } : report.programId,
        findingId: finding ? { _id: finding._id, title: finding.title } : report.findingId,
      };
      return res.status(200).json(populated);
    }

    const report = await Report.findById(req.params.id)
      .populate("targetId", "domain type")
      .populate("programId", "name company")
      .populate("findingId", "title");

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateReport = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.reports.findIndex(r => r._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Report not found" });
      }

      const updated = {
        ...memDb.reports[idx],
        ...req.body,
        updatedAt: new Date(),
      };

      memDb.reports[idx] = updated;

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "report_updated",
        programId: updated.programId,
        targetId: updated.targetId,
        userId: req.user ? req.user._id : null,
        description: `Report "${updated.title}" was updated in-memory.`,
        timestamp: new Date(),
      });

      return res.status(200).json(updated);
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    const updatedReport = await Report.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("targetId", "domain")
      .populate("programId", "name");

    await ActivityLog.create({
      eventType: "report_updated",
      programId: updatedReport.programId,
      targetId: updatedReport.targetId,
      userId: req.user ? req.user._id : null,
      description: `Report "${updatedReport.title}" was updated.`,
    });

    res.status(200).json(updatedReport);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteReport = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const idx = memDb.reports.findIndex(r => r._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ message: "Report not found" });
      }

      const report = memDb.reports[idx];
      memDb.reports.splice(idx, 1);

      memDb.activityLogs.push({
        _id: "a_" + Math.random().toString(36).substr(2, 9),
        eventType: "report_deleted",
        programId: report.programId,
        targetId: report.targetId,
        userId: req.user ? req.user._id : null,
        description: `Report "${report.title}" was deleted in-memory.`,
        timestamp: new Date(),
      });

      return res.status(200).json({ message: "Report deleted successfully", id: req.params.id });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    await Report.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      eventType: "report_deleted",
      programId: report.programId,
      targetId: report.targetId,
      userId: req.user ? req.user._id : null,
      description: `Report "${report.title}" was deleted.`,
    });

    res.status(200).json({ message: "Report deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const exportReport = async (req, res) => {
  try {
    let report;
    if (mongoose.connection.readyState !== 1) {
      report = memDb.reports.find(r => r._id === req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
    } else {
      report = await Report.findById(req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
    }

    res.setHeader("Content-Type", "text/markdown");
    res.setHeader("Content-Disposition", `attachment; filename="${report.title.replace(/[^a-z0-9]+/gi, "_").toLowerCase()}.md"`);
    res.status(200).send(report.reportContent || "");
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport,
  exportReport,
};
