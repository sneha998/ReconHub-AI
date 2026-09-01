const axios = require("axios");

const NVD_API_BASE = "https://services.nvd.nist.gov/rest/json";

const DEMO_CVE_CACHE = [
  {
    id: "CVE-2024-3094",
    description: "XZ Utils backdoor in liblzma allows pre-authenticated SSH remote code execution on affected distributions.",
    severity: "CRITICAL",
    cvssScore: 10.0,
    published: "2024-03-29T17:15:00.000",
    modified: "2024-04-01T19:15:00.000",
    references: [
      "https://nvd.nist.gov/vuln/detail/CVE-2024-3094",
      "https://www.openwall.com/lists/oss-security/2024/03/29/4",
    ],
  },
  {
    id: "CVE-2023-44487",
    description: "HTTP/2 Rapid Reset attack: malicious clients can generate and cancel streams to exhaust server resources, enabling denial of large services.",
    severity: "HIGH",
    cvssScore: 7.5,
    published: "2023-10-10T14:15:00.000",
    modified: "2023-10-17T20:15:00.000",
    references: [
      "https://nvd.nist.gov/vuln/detail/CVE-2023-44487",
      "https://cloud.google.com/blog/products/identity-security/how-it-works-the-http-2-rapid-reset-dos-denial-of-service-attack",
    ],
  },
  {
    id: "CVE-2024-21412",
    description: "Microsoft Windows SmartScreen bypass allows an attacker to craft a malicious Internet Shortcut (.url) that bypasses the Mark-of-the-Web protections.",
    severity: "HIGH",
    cvssScore: 8.1,
    published: "2024-02-13T17:15:00.000",
    modified: "2024-02-13T17:15:00.000",
    references: ["https://msrc.microsoft.com/update-guide/vulnerability/CVE-2024-21412"],
  },
  {
    id: "CVE-2024-0204",
    description: "Fortra GoAnywhere MFT 7.4.1 path traversal vulnerability allows unauthenticated administrative account creation.",
    severity: "CRITICAL",
    cvssScore: 9.8,
    published: "2024-01-22T17:15:00.000",
    modified: "2024-01-25T16:15:00.000",
    references: ["https://nvd.nist.gov/vuln/detail/CVE-2024-0204"],
  },
  {
    id: "CVE-2024-23897",
    description: "Jenkins CLI arbitrary file read vulnerability via the @-symbol followed by a file path parameter.",
    severity: "CRITICAL",
    cvssScore: 9.8,
    published: "2024-01-24T13:15:00.000",
    modified: "2024-01-24T13:15:00.000",
    references: ["https://nvd.nist.gov/vuln/detail/CVE-2024-23897"],
  },
  {
    id: "CVE-2023-50164",
    description: "Apache Struts 2 file upload path traversal allows remote attackers to upload malicious files to arbitrary paths.",
    severity: "CRITICAL",
    cvssScore: 9.8,
    published: "2023-12-07T14:15:00.000",
    modified: "2023-12-11T19:15:00.000",
    references: ["https://nvd.nist.gov/vuln/detail/CVE-2023-50164"],
  },
  {
    id: "CVE-2023-46805",
    description: "Ivanti Connect Secure authentication bypass via an administrative web component allowing unauthenticated access to restricted functionality.",
    severity: "CRITICAL",
    cvssScore: 8.2,
    published: "2024-01-10T14:15:00.000",
    modified: "2024-01-31T19:15:00.000",
    references: ["https://nvd.nist.gov/vuln/detail/CVE-2023-46805"],
  },
  {
    id: "CVE-2023-22515",
    description: "Atlassian Confluence Data Center and Server broken access control vulnerability allows unauthenticated attackers to create administrator accounts.",
    severity: "CRITICAL",
    cvssScore: 9.8,
    published: "2023-10-04T14:15:00.000",
    modified: "2023-10-13T13:15:00.000",
    references: ["https://nvd.nist.gov/vuln/detail/CVE-2023-22515"],
  },
];

const pickFromCache = (keyword, limit) => {
  if (!keyword) return DEMO_CVE_CACHE.slice(0, limit);
  const k = keyword.toLowerCase();
  const filtered = DEMO_CVE_CACHE.filter(
    (c) => c.id.toLowerCase().includes(k) || c.description.toLowerCase().includes(k)
  );
  return filtered.length > 0 ? filtered.slice(0, limit) : DEMO_CVE_CACHE.slice(0, limit);
};

const fetchFromNvd = async (keyword, limit = 20) => {
  try {
    const headers = process.env.NVD_API_KEY
      ? { "apiKey": process.env.NVD_API_KEY }
      : {};
    const response = await axios.get(`${NVD_API_BASE}/cves/2.0`, {
      params: {
        keywordSearch: keyword || undefined,
        resultsPerPage: limit,
      },
      headers,
      timeout: 8000,
    });
    const cves = (response.data.vulnerabilities || []).map((vuln) => {
      const cve = vuln.cve;
      const metrics = cve.metrics || {};
      const cvss =
        metrics.cvssMetricV31?.[0]?.cvssData ||
        metrics.cvssMetricV30?.[0]?.cvssData ||
        metrics.cvssMetricV2?.[0]?.cvssData ||
        null;
      return {
        id: cve.id,
        description:
          cve.descriptions?.find((d) => d.lang === "en")?.value ||
          "No description available.",
        severity: cvss?.baseSeverity || "UNKNOWN",
        cvssScore: cvss?.baseScore || null,
        published: cve.published,
        modified: cve.lastModified,
        references: cve.references?.map((r) => r.url) || [],
      };
    });
    return { cves, source: "NVD_LIVE", error: null };
  } catch (err) {
    console.error("NVD live fetch failed:", err.message);
    return { cves: pickFromCache(keyword, limit), source: "NVD_CACHE", error: err.message };
  }
};

module.exports = { fetchFromNvd, pickFromCache, DEMO_CVE_CACHE };