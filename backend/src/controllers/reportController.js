const mongoose = require("mongoose");
const Report = require("../models/Report");
const Finding = require("../models/Finding");
const ActivityLog = require("../models/ActivityLog");
const memDb = require("../db/memDb");
const axios = require("axios");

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

    let reportContent = "";
    let isAIGenerated = false;

    // Check if OpenAI API Key is configured
    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey && apiKey.trim() !== "" && apiKey !== "YOUR_OPENAI_API_KEY") {
      try {
        const response = await axios.post(
          "https://api.openai.com/v1/chat/completions",
          {
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: "You are an expert Cybersecurity Architect and Bug Bounty Reporter.",
              },
              {
                role: "user",
                content: `Generate a professional vulnerability report suitable for a bug bounty submission based on the following authenticated finding details.

Finding Details:
- Title: ${finding.title}
- Program: ${programName}
- Target Asset: ${targetDomain} (${targetType})
- Severity: ${finding.severity}
- Description: ${finding.description || "No description provided."}
- Impact: ${finding.impact || "Evidence not provided."}
- Evidence: ${finding.evidence || "Evidence not provided."}
- Affected Endpoint: ${finding.affectedEndpoint || "Evidence not provided."}
- Reproduction Steps: ${finding.reproductionSteps || "Evidence not provided."}
- Remediation: ${finding.remediation || "Evidence not provided."}

Instructions:
1. Generate the report in highly professional Markdown format.
2. Structure the report exactly with these sections:
   - # Executive Summary
   - ## Vulnerability Description
   - ## Severity & Technical Impact
   - ## Affected Assets
   - ## Evidence
   - ## Detailed Steps to Reproduce
   - ## Remediation & Mitigation
   - ## References & Resources
3. Crucial rule: DO NOT fabricate any evidence, CVEs, payloads, URLs, screenshots, or vulnerability claims. If any detail (e.g. Evidence, Impact, or Reproduction Steps) is missing or empty, explicitly output "Evidence not provided." in that section.
4. Keep the tone technical, objective, and clear.`,
              },
            ],
            temperature: 0.2,
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            timeout: 10000,
          }
        );

        reportContent = response.data.choices[0].message.content;
        isAIGenerated = true;
      } catch (apiError) {
        console.error("OpenAI API call failed, falling back to local generation:", apiError.message);
      }
    }

    // Fallback static high-quality template generator (if API key is missing or failed)
    if (!reportContent) {
      reportContent = `
# Executive Summary
This report describes a security vulnerability identified in **${programName}** affecting the asset **${targetDomain}**. A **${finding.severity}** severity finding was discovered during authorized security assessments.

## Vulnerability Description
${finding.description || "No description provided."}

## Severity & Technical Impact
- **Severity**: ${finding.severity}
- **Impact**: ${finding.impact || "Evidence not provided."}

## Affected Assets
- **Domain/IP/URL**: ${targetDomain} (${targetType})
- **Affected Endpoint**: ${finding.affectedEndpoint || "Evidence not provided."}

## Evidence
${finding.evidence || "Evidence not provided."}

## Detailed Steps to Reproduce
${finding.reproductionSteps || "Evidence not provided."}

## Remediation & Mitigation
${finding.remediation || "Evidence not provided."}

## References & Resources
- OWASP Top 10 Reference
- Standard Vendor Remediation Guidelines
- *Report generated via ReconHub AI Command Center.*
`;
      isAIGenerated = false;
    }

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
        description: `Vulnerability report generated for finding "${finding.title}" in-memory (${isAIGenerated ? "AI Generated" : "Template Generated"}).`,
        timestamp: new Date(),
      });

      return res.status(201).json(report);
    }

    const report = await Report.create({
      title,
      findingId: finding._id,
      targetId: finding.targetId._id,
      programId: finding.programId._id,
      vulnerabilityType: finding.title,
      severity: finding.severity,
      reportContent,
      isAIGenerated,
      status: "Draft",
    });

    await ActivityLog.create({
      eventType: "report_generated",
      programId: finding.programId._id,
      targetId: finding.targetId._id,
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

module.exports = {
  generateReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport,
};
