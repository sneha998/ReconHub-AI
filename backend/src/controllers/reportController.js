const Report = require("../models/Report");

const generateReport = async (
  req,
  res
) => {
  try {
    const {
      vulnerabilityType,
      severity,
    } = req.body;

    const reportContent = `
# Vulnerability Report

Type: ${vulnerabilityType}

Severity: ${severity}

Description:
This vulnerability was identified during testing.

Impact:
Potential security impact on the target application.

Recommendation:
Apply proper security controls.
`;

    const report =
      await Report.create({
        vulnerabilityType,
        severity,
        reportContent,
      });

    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  generateReport,
};