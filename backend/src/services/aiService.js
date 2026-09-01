const axios = require("axios");

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

const summarizeRecon = async ({ assets, technologies = [] }) => {
  const list = (assets || []).slice(0, 80);
  const lines = list.map((a) => `- ${a.value || a} (${a.type || "asset"})`).join("\n");
  const tech = technologies.length ? `Observed technologies: ${technologies.join(", ")}` : "";
  return [
    "Recon summary (potential priorities, not confirmed vulnerabilities):",
    tech,
    `\nAssets observed (${list.length}):\n${lines}`,
    "\nSuggested next steps:",
    "- Manually review any subdomain that exposes admin, dev, staging, or internal services.",
    "- Validate authentication on identified API endpoints.",
    "- Confirm any dangling DNS / takeover candidates before reporting.",
    "\nDisclaimer: AI output is research assistance only. Nothing here is a confirmed vulnerability.",
  ].join("\n");
};

const prioritizeAssets = async (assets) => {
  const list = (assets || []).slice(0, 60);
  const candidates = list.filter((a) => {
    const v = String(a.value || "").toLowerCase();
    return /admin|dev|staging|api|internal|beta|test|debug|gitlab|jira|kube|grafana/.test(v);
  });
  const highPriority = (candidates.length ? candidates : list.slice(0, 5)).slice(0, 10);
  return {
    highPriority,
    note:
      "These assets are flagged as 'Potential priority' based on naming conventions only. " +
      "Manual verification is required before any vulnerability claim.",
  };
};

const summarizeFinding = async (finding) => {
  return [
    `## ${finding.title || "Finding"}`,
    `Severity: ${finding.severity || "Unknown"}`,
    `\n${(finding.description || "").trim()}`,
    `\n### Impact\n${(finding.impact || "Not specified.").trim()}`,
    `\n### Reproduction\n${(finding.reproductionSteps || "Not provided.").trim()}`,
    `\n### Remediation\n${(finding.remediation || "Not specified.").trim()}`,
  ].join("\n");
};

const explainImpact = async (finding) => {
  const sev = (finding.severity || "Medium").toLowerCase();
  return [
    `Based on the provided context, this ${sev} severity finding could allow an attacker to:`,
    " - Interact with sensitive application state the affected asset was not meant to expose.",
    " - Potentially extend access depending on the privileges of any service consuming the affected endpoint.",
    " - Chain with adjacent weaknesses depending on the surrounding architecture.",
    "\nThis is research assistance, not a confirmed impact statement. The researcher must validate.",
  ].join("\n");
};

const suggestRemediation = async (finding) => {
  const vulnType = (finding.vulnerabilityType || finding.title || "").toLowerCase();
  const map = {
    xss: "Apply contextual HTML output encoding on user-supplied input, set a strict Content-Security-Policy, and use the HttpOnly + Secure attributes on session cookies.",
    sqli: "Use parameterized queries / prepared statements. Refactor string-concatenated SQL and enforce least-privilege on the database account used by the application.",
    ssrf: "Validate URLs against an allow-list, disable redirect following on outbound fetches, and isolate the application network from internal metadata services.",
    idor: "Add server-side authorization checks that verify the requesting user owns the resource being accessed. Use opaque, unguessable identifiers (UUIDv4).",
    rce: "Sanitize all inputs that may flow into shell or eval-like calls. Disable unneeded interpreters and run the application with least privilege.",
    "broken access control": "Enforce server-side authorization on every privileged action and resource access. Audit middleware for missing role checks.",
    "security misconfiguration": "Harden defaults: disable directory listings, remove sample apps, lock down administrative endpoints, and review cloud / framework defaults.",
    "information disclosure": "Restrict access to debug endpoints and sensitive files. Disable verbose error messages in production responses.",
    csrf: "Use anti-CSRF tokens on state-changing requests and enforce SameSite=Lax/Strict on session cookies.",
  };
  const remediation =
    Object.entries(map).find(([k]) => vulnType.includes(k))?.[1] ||
    "Apply secure-by-default settings, validate all inputs, enforce least privilege, and follow OWASP guidance for the relevant vulnerability class.";
  return [
    "Suggested defensive remediation:",
    remediation,
    "\nAlways pair this recommendation with the original vendor or framework security guidance.",
  ].join("\n");
};

const generateReportSections = async (finding) => {
  return {
    summary:
      finding.summary ||
      `A ${(finding.severity || "Medium").toLowerCase()} severity issue was identified during authorized assessment of ${finding.target || "the target"}.`,
    description:
      finding.description ||
      "A description of the affected behavior was supplied by the researcher.",
    impact:
      finding.impact ||
      "An attacker could leverage this finding to gain unauthorized capability over the affected system.",
    remediation:
      finding.remediation ||
      "Apply input validation, enforce least privilege, and follow secure-by-default configuration.",
  };
};

const callOpenAI = async (systemPrompt, userPrompt, opts = {}) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "YOUR_OPENAI_API_KEY") {
    return { ok: false, content: null, reason: "no_api_key" };
  }
  try {
    const response = await axios.post(
      OPENAI_URL,
      {
        model: opts.model || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: opts.temperature ?? 0.2,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        timeout: 15000,
      }
    );
    const content = response?.data?.choices?.[0]?.message?.content || null;
    return { ok: true, content, reason: null };
  } catch (err) {
    console.error("OpenAI call failed:", err.message);
    return { ok: false, content: null, reason: err.message };
  }
};

module.exports = {
  summarizeRecon,
  prioritizeAssets,
  summarizeFinding,
  explainImpact,
  suggestRemediation,
  generateReportSections,
  callOpenAI,
};