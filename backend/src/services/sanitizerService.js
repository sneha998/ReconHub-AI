const DOMAIN_REGEX = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i;
const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
const URL_REGEX = /^https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/i;

const determineType = (str) => {
  if (IP_REGEX.test(str)) return "IP";
  if (URL_REGEX.test(str)) return "URL";
  return "Subdomain";
};

const classify = (entry) => {
  if (URL_REGEX.test(entry)) return "URL";
  if (IP_REGEX.test(entry)) return "IP";
  if (DOMAIN_REGEX.test(entry)) return "Domain";
  return null;
};

const stripToHost = (entry) =>
  entry
    .replace(/^(https?:\/\/)?(www\.)?/, "")
    .split("/")[0]
    .split(":")[0];

const sanitizeRaw = (rawText) => {
  const entries = String(rawText || "")
    .split(/[\n\r,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  let valid = [];
  let invalid = 0;
  const domains = [];
  const ips = [];
  const urls = [];

  for (const e of entries) {
    const host = stripToHost(e);
    if (URL_REGEX.test(e)) {
      valid.push(e);
      urls.push(e);
    } else if (IP_REGEX.test(host)) {
      valid.push(host);
      ips.push(host);
    } else if (DOMAIN_REGEX.test(host)) {
      valid.push(host);
      domains.push(host);
    } else {
      invalid++;
    }
  }

  const seen = new Set();
  const unique = [];
  for (const v of valid) {
    const k = v.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      unique.push(v);
    }
  }
  const duplicatesRemoved = valid.length - unique.length;

  return {
    rawEntries: entries.length,
    uniqueEntries: unique.length,
    duplicatesRemoved,
    invalidCount: invalid,
    domains: domains.length,
    ips: ips.length,
    urls: urls.length,
    cleaned: unique,
    categorized: { domains: Array.from(new Set(domains.map((d) => d.toLowerCase()))), ips: Array.from(new Set(ips)) },
  };
};

module.exports = { sanitizeRaw, classify, determineType };