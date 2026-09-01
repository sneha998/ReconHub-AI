const ai = require("./aiService");

const buildFallbackReport = (finding, targetDomain, targetType, programName) => {
  return [
    "# Executive Summary",
    `This report describes a security vulnerability identified in **${programName}** affecting the asset **${targetDomain}**. A **${finding.severity}** severity finding was discovered during authorized security assessments.`,
    "",
    "## Vulnerability Description",
    finding.description || "No description provided.",
    "",
    "## Severity & Technical Impact",
    "- **Severity**: " + finding.severity,
    "- **Impact**: " + (finding.impact || "Not specified."),
    "",
    "## Affected Assets",
    `- **Domain/IP/URL**: ${targetDomain} (${targetType})`,
    `- **Affected Endpoint**: ${finding.affectedEndpoint || "Not specified."}`,
    "",
    "## Evidence",
    finding.evidence || "Not provided.",
    "",
    "## Detailed Steps to Reproduce",
    finding.reproductionSteps || "Not provided.",
    "",
    "## Remediation & Mitigation",
    finding.remediation || "Not specified.",
    "",
    "## References & Resources",
    "- OWASP Top 10 Reference",
    "- Standard Vendor Remediation Guidelines",
    "- *Report generated via ReconHub AI Command Center.*",
  ].join("\n");
};

const buildAiPrompt = (finding, programName, targetDomain, targetType) => {
  return `Generate a professional vulnerability report suitable for a bug bounty submission based on the following authenticated finding details.

Finding Details:
- Title: ${finding.title}
- Program: ${programName}
- Target Asset: ${targetDomain} (${targetType})
- Severity: ${finding.severity}
- Description: ${finding.description || "No description provided."}
- Impact: ${finding.impact || "Not specified."}
- Evidence: ${finding.evidence || "Not specified."}
- Affected Endpoint: ${finding.affectedEndpoint || "Not specified."}
- Reproduction Steps: ${finding.reproductionSteps || "Not specified."}
- Remediation: ${finding.remediation || "Not specified."}

Instructions:
1. Generate the report in highly professional Markdown format.
2. Use these sections: Executive Summary, Vulnerability Description, Severity & Technical Impact, Affected Assets, Evidence, Steps to Reproduce, Remediation & Mitigation, References & Resources.
3. DO NOT fabricate evidence, CVEs, payloads, URLs, screenshots, or vulnerability claims. If any detail is missing, explicitly output "Not specified." in that section.
5. Keep the tone technical, objective, and clear.`;
};

const generate = async (finding, programName, targetDomain, targetType) => {
  const prompt = buildAiPrompt(finding, programName, targetDomain, targetType);
  const result = await ai.callOpenAI(
    "You are an expert Cybersecurity Architect and Bug Bounty Reporter.",
    prompt,
    { model: "gpt-4o-mini", temperature: 0.2 }
  );
  if (result.ok && result.content) {
    return { content: result.content, isAIGenerated: true };
  }
  return { content: buildFallbackReport(finding, targetDomain, targetType, programName), isAIGenerated: false };
};

module.exports = { generate, buildFallbackReport };