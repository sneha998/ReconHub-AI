const bcrypt = require("bcryptjs");

// In-Memory Database Fallback
const memDb = {
  users: [],
  programs: [],
  targets: [],
  reconRecords: [],
  findings: [],
  reports: [],
  activityLogs: [],
  notifications: [],
};

// Seed initial admin user
const adminPasswordHash = bcrypt.hashSync("admin123", 10);
const researcherPasswordHash = bcrypt.hashSync("researcher123", 10);

memDb.users.push(
  {
    _id: "u1",
    name: "Admin User",
    email: "admin@reconhub.ai",
    password: adminPasswordHash,
    role: "admin",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=admin",
    createdAt: new Date(),
  },
  {
    _id: "u2",
    name: "Alex Researcher",
    email: "alex@reconhub.ai",
    password: researcherPasswordHash,
    role: "researcher",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=alex",
    createdAt: new Date(),
  }
);

// Seed Programs
memDb.programs.push(
  {
    _id: "p1",
    name: "Acme Security Bounty",
    company: "Acme Corp",
    platform: "HackerOne",
    URL: "https://hackerone.com/acme",
    scope: "*.acme.com, api.acme.com, staging.acme.com",
    status: "Active",
    priority: "Critical",
    rewardRange: "$100 - $5,000",
    notes: "Primary testing targets. Focus on subdomains and misconfigurations.",
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000),
  },
  {
    _id: "p2",
    name: "NovaCloud Bug Bounty",
    company: "NovaCloud Inc",
    platform: "Bugcrowd",
    URL: "https://bugcrowd.com/novacloud",
    scope: "*.novacloud-api.com, novacloud-portal.com",
    status: "Active",
    priority: "High",
    rewardRange: "$200 - $8,000",
    notes: "Cloud infrastructure assessment. IDORs and SSRFs are highly valued.",
    createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000),
  },
  {
    _id: "p3",
    name: "Example Labs Disclosure",
    company: "Example Labs",
    platform: "Intigriti",
    URL: "https://intigriti.com/example-labs",
    scope: "examplelabs.io, *.examplelabs.io",
    status: "Paused",
    priority: "Medium",
    rewardRange: "Points Only",
    notes: "Vulnerability disclosure program for research projects.",
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
  }
);

// Seed Targets
memDb.targets.push(
  {
    _id: "t1",
    programId: "p1",
    domain: "acme.com",
    type: "Domain",
    scope: "In-Scope",
    status: "Active",
    notes: "Main web application.",
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000),
  },
  {
    _id: "t2",
    programId: "p1",
    domain: "api.acme.com",
    type: "API",
    scope: "In-Scope",
    status: "Active",
    notes: "REST API endpoints. Authenticated traffic only.",
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000),
  },
  {
    _id: "t3",
    programId: "p1",
    domain: "staging.acme.com",
    type: "Subdomain",
    scope: "In-Scope",
    status: "Monitored",
    notes: "Internal staging server.",
    createdAt: new Date(Date.now() - 9 * 24 * 3600 * 1000),
  },
  {
    _id: "t4",
    programId: "p2",
    domain: "novacloud-portal.com",
    type: "Domain",
    scope: "In-Scope",
    status: "Active",
    notes: "Main customer dashboard.",
    createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000),
  },
  {
    _id: "t5",
    programId: "p2",
    domain: "api.novacloud-api.com",
    type: "API",
    scope: "In-Scope",
    status: "Active",
    notes: "Backend cloud API.",
    createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000),
  },
  {
    _id: "t6",
    programId: "p2",
    domain: "192.168.100.15",
    type: "IP",
    scope: "In-Scope",
    status: "Monitored",
    notes: "Target edge router.",
    createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000),
  },
  {
    _id: "t7",
    programId: "p3",
    domain: "examplelabs.io",
    type: "Domain",
    scope: "In-Scope",
    status: "Active",
    notes: "Main research site.",
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
  },
  {
    _id: "t8",
    programId: "p3",
    domain: "dev.examplelabs.io",
    type: "Subdomain",
    scope: "Out-of-Scope",
    status: "Archived",
    notes: "Legacy development box.",
    createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000),
  }
);

// Seed 20+ Recon records
const reconValues = [
  { value: "admin.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "blog.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "vpn.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "mail.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "dev.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "gitlab.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "metrics.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "status.acme.com", targetId: "t1", programId: "p1", type: "Subdomain" },
  { value: "10.0.1.5", targetId: "t3", programId: "p1", type: "IP" },
  { value: "10.0.1.10", targetId: "t3", programId: "p1", type: "IP" },
  { value: "beta.novacloud-portal.com", targetId: "t4", programId: "p2", type: "Subdomain" },
  { value: "internal.novacloud-portal.com", targetId: "t4", programId: "p2", type: "Subdomain" },
  { value: "kube.novacloud-portal.com", targetId: "t4", programId: "p2", type: "Subdomain" },
  { value: "grafana.novacloud-portal.com", targetId: "t4", programId: "p2", type: "Subdomain" },
  { value: "https://api.novacloud-api.com/v1/auth", targetId: "t5", programId: "p2", type: "URL" },
  { value: "https://api.novacloud-api.com/v1/users", targetId: "t5", programId: "p2", type: "URL" },
  { value: "https://api.novacloud-api.com/v1/status", targetId: "t5", programId: "p2", type: "URL" },
  { value: "192.168.100.20", targetId: "t6", programId: "p2", type: "IP" },
  { value: "test.examplelabs.io", targetId: "t7", programId: "p3", type: "Subdomain" },
  { value: "doc.examplelabs.io", targetId: "t7", programId: "p3", type: "Subdomain" },
  { value: "files.examplelabs.io", targetId: "t7", programId: "p3", type: "Subdomain" },
  { value: "stage.examplelabs.io", targetId: "t7", programId: "p3", type: "Subdomain" },
];

reconValues.forEach((rv, i) => {
  memDb.reconRecords.push({
    _id: `rec${i + 1}`,
    targetId: rv.targetId,
    programId: rv.programId,
    value: rv.value,
    type: rv.type,
    source: "Subfinder",
    status: "Active",
    createdAt: new Date(Date.now() - (6 - Math.floor(i / 4)) * 24 * 3600 * 1000),
  });
});

// Seed 8+ Findings
memDb.findings.push(
  {
    _id: "f1",
    title: "SQL Injection in Search Endpoint",
    targetId: "t1",
    programId: "p1",
    severity: "Critical",
    description: "The 'q' parameter in the main search bar on acme.com is vulnerable to union-based SQL injection, allowing unauthenticated database extraction.",
    impact: "Unauthenticated remote database compromise. Attacker can access sensitive user data, admin hashes, and session tokens.",
    evidence: "Payload: `search?q=1' UNION SELECT username, password FROM users-- -` returned database rows.",
    affectedEndpoint: "/search?q=",
    reproductionSteps: "1. Navigate to https://acme.com/search\n2. Enter the union payload into the search field.\n3. Observe database output printed to the screen.",
    remediation: "Implement parameterized queries and robust input validation or use an ORM.",
    status: "Open",
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
  },
  {
    _id: "f2",
    title: "Broken Object Level Authorization (BOLA) in API",
    targetId: "t2",
    programId: "p1",
    severity: "High",
    description: "An authenticated user can fetch billing statements of any other user by modifying the `statement_id` path parameter in the API.",
    impact: "Direct access to billing details, names, addresses, and credit card last 4 digits of all customers.",
    evidence: "GET /api/v1/billing/statement/99120 returned data of user 551 instead of the authenticated session owner.",
    affectedEndpoint: "/api/v1/billing/statement/:id",
    reproductionSteps: "1. Log into your account on Acme Corp.\n2. Note the API call to fetch your invoice.\n3. Change the statement ID in Burp Suite to another customer ID.\n4. Observe the statement data is returned successfully.",
    remediation: "Implement user-ownership checks in the controller layer before fetching DB records.",
    status: "Reported",
    createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000),
  },
  {
    _id: "f3",
    title: "Server-Side Request Forgery (SSRF) on NovaCloud Portal",
    targetId: "t4",
    programId: "p2",
    severity: "Critical",
    description: "The custom dashboard profile picture upload allows supplying a remote URL. The backend fetches this URL directly without validation, permitting SSRF against the cloud metadata service.",
    impact: "Access to private cloud metadata server and IAM credentials, potentially leading to full cluster takeover.",
    evidence: "Inputting `http://169.254.169.254/latest/meta-data/` returns AWS metadata content.",
    affectedEndpoint: "/profile/upload-url",
    reproductionSteps: "1. Navigate to Profile settings.\n2. Click Upload via URL.\n3. Supply AWS metadata IP.\n4. Observe response body containing AWS credentials.",
    remediation: "Validate remote URLs against an allowed list, disable redirect following, and run metadata service in secure v2 mode.",
    status: "Open",
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
  },
  {
    _id: "f4",
    title: "Cross-Site Scripting (XSS) on Acme Staging",
    targetId: "t3",
    programId: "p1",
    severity: "Medium",
    description: "Reflected Cross-Site Scripting is present in the `err` query parameter of staging.acme.com/error page.",
    impact: "Execution of arbitrary JavaScript in user context, allowing session hijacking via cookie theft.",
    evidence: "URL: `https://staging.acme.com/error?err=<script>alert(origin)</script>` launches pop-up.",
    affectedEndpoint: "/error?err=",
    reproductionSteps: "1. Load the payload link in Chrome.\n2. Observe the alert dialog demonstrating execution.",
    remediation: "Apply proper HTML entity encoding on user inputs before rendering.",
    status: "Draft",
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
  },
  {
    _id: "f5",
    title: "Weak CORS Policy on API portal",
    targetId: "t5",
    programId: "p2",
    severity: "Medium",
    description: "The CORS configuration header `Access-Control-Allow-Origin` is set to echo back any value from the client `Origin` header with `Access-Control-Allow-Credentials: true`.",
    impact: "Malicious websites can issue cross-origin requests to read private account details of authenticated visitors.",
    evidence: "Response contains `Access-Control-Allow-Origin: http://evil.com` and `Access-Control-Allow-Credentials: true`.",
    affectedEndpoint: "/api/novacloud-api.com",
    reproductionSteps: "1. Issue API request with `Origin: http://evil.com`.\n2. Observe CORS headers echoed back in response.",
    remediation: "Only permit trusted subdomains in the CORS origin configurations, never reflect arbitrary strings.",
    status: "Open",
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
  },
  {
    _id: "f6",
    title: "Information Disclosure via Open Git Directory",
    targetId: "t7",
    programId: "p3",
    severity: "High",
    description: "The `.git` directory on examplelabs.io is exposed and accessible to the public, letting researchers reconstruct the source code repository.",
    impact: "Full source code exposure, revealing database credentials, API keys, and internal documentation.",
    evidence: "Accessing `https://examplelabs.io/.git/config` succeeds.",
    affectedEndpoint: "/.git/",
    reproductionSteps: "1. Curl the git config file on target.\n2. Observe file download.",
    remediation: "Configure the webserver (Nginx/Apache) to deny access to dotfiles and directories.",
    status: "Open",
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
  },
  {
    _id: "f7",
    title: "Subdomain Takeover on status.acme.com",
    targetId: "t1",
    programId: "p1",
    severity: "High",
    description: "status.acme.com points to a non-existent Github Pages domain via a CNAME record, allowing any user to claim the domain.",
    impact: "Phishing, session fixation, and cookies stealing by hosting a malicious page under acme.com subdomain.",
    evidence: "CNAME `acmestatus.github.io` returns 404.",
    affectedEndpoint: "status.acme.com",
    reproductionSteps: "1. Dig the subdomain status.acme.com.\n2. Verify it points to GitHub pages and is unclaimed.",
    remediation: "Remove the stale DNS CNAME entry.",
    status: "Resolved",
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
  },
  {
    _id: "f8",
    title: "Unencrypted Admin Login Portal over HTTP",
    targetId: "t6",
    programId: "p2",
    severity: "Low",
    description: "The router's admin portal is accessible over HTTP on port 80 without SSL enforcement.",
    impact: "Credentials can be intercepted in cleartext via MITM on local network paths.",
    evidence: "Port 80 is listening and returns the login page without redirection to HTTPS.",
    affectedEndpoint: "http://192.168.100.15/login",
    reproductionSteps: "1. Open http link in browser.\n2. See login form rendered over HTTP.",
    remediation: "Enforce redirection to port 443 with HTTPS and apply HSTS headers.",
    status: "Closed",
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
  }
);

// Seed 5+ Reports
const reportTemplates = [
  {
    title: "Vulnerability Report: SQL Injection in Search Endpoint",
    findingId: "f1",
    targetId: "t1",
    programId: "p1",
    vulnerabilityType: "SQL Injection",
    severity: "Critical",
    content: `# Executive Summary
A critical Union-based SQL Injection vulnerability was identified in the main search page of **Acme Corp**. This vulnerability allows unauthenticated attackers to query database schemas, pull user records, and potentially compromise database administrator sessions.

## Vulnerability Description
The search endpoint '/search?q=' fails to sanitize or parameterize the 'q' query parameter. This input is directly concatenated into a dynamic SQL query string, enabling execution of sub-queries.

## Severity & Technical Impact
- **Severity**: Critical
- **Impact**: Full database leak including sensitive security researcher profiles and password hashes.

## Affected Assets
- **Domain**: acme.com
- **Affected Endpoint**: /search?q=

## Evidence
\`\`\`sql
UNION SELECT username, password FROM users-- -
\`\`\`
Returned user database details directly in search elements.

## Detailed Steps to Reproduce
1. Navigate to https://acme.com/search
2. Inject SQL UNION statement.
3. Inspect search output.

## Remediation & Mitigation
Please update the search database controller to use parameterized bindings instead of string concat.`,
  },
  {
    title: "Vulnerability Report: SSRF on NovaCloud Portal",
    findingId: "f3",
    targetId: "t4",
    programId: "p2",
    vulnerabilityType: "Server-Side Request Forgery",
    severity: "Critical",
    content: `# Executive Summary
A critical Server-Side Request Forgery (SSRF) was discovered in the profile picture import feature. Attackers can trigger HTTP requests originating from the internal servers to bypass private firewalls.

## Vulnerability Description
The portal's backend retrieves images from user-supplied URLs without restricting IP ranges or hostname paths.

## Severity & Technical Impact
- **Severity**: Critical
- **Impact**: Extraction of cloud metadata access tokens leading to cluster takeover.

## Affected Assets
- **Domain**: novacloud-portal.com
- **Endpoint**: /profile/upload-url

## Evidence
Fetching \`http://169.254.169.254/latest/meta-data/\` successfully dumped internal network configurations.

## Detailed Steps to Reproduce
1. Submit SSRF payload in URL photo box.
2. View response.

## Remediation & Mitigation
Implement restrictive DNS and host white-lists for external image queries.`,
  }
];

reportTemplates.forEach((rt, i) => {
  memDb.reports.push({
    _id: `rep${i + 1}`,
    title: rt.title,
    findingId: rt.findingId,
    targetId: rt.targetId,
    programId: rt.programId,
    vulnerabilityType: rt.vulnerabilityType,
    severity: rt.severity,
    reportContent: rt.content,
    isAIGenerated: true,
    status: "Draft",
    createdAt: new Date(Date.now() - (3 - i) * 24 * 3600 * 1000),
  });
});

memDb.reports.push(
  {
    _id: "rep3",
    title: "Vulnerability Report: BOLA in API",
    findingId: "f2",
    targetId: "t2",
    programId: "p1",
    vulnerabilityType: "BOLA",
    severity: "High",
    reportContent: "# BOLA Report\n\nUnder investigation.",
    isAIGenerated: false,
    status: "Submitted",
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
  },
  {
    _id: "rep4",
    title: "Vulnerability Report: Information Disclosure",
    findingId: "f6",
    targetId: "t7",
    programId: "p3",
    vulnerabilityType: "Info Disclosure",
    severity: "High",
    reportContent: "# Open Git Repo\n\nNeeds review.",
    isAIGenerated: false,
    status: "Draft",
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
  },
  {
    _id: "rep5",
    title: "Vulnerability Report: Subdomain Takeover",
    findingId: "f7",
    targetId: "t1",
    programId: "p1",
    vulnerabilityType: "Subdomain Takeover",
    severity: "High",
    reportContent: "# Takeover Report\n\nResolved.",
    isAIGenerated: true,
    status: "Archived",
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
  }
);

// Seed Activity Logs
memDb.activityLogs.push(
  {
    _id: "a1",
    timestamp: new Date(Date.now() - 10 * 24 * 3600 * 1000),
    eventType: "program_created",
    programId: "p1",
    userId: "u1",
    description: "Program \"Acme Security Bounty\" was created by Admin User.",
  },
  {
    _id: "a2",
    timestamp: new Date(Date.now() - 9 * 24 * 3600 * 1000),
    eventType: "target_created",
    programId: "p1",
    targetId: "t1",
    userId: "u1",
    description: "Target \"acme.com\" (Domain) was added to program \"Acme Security Bounty\".",
  },
  {
    _id: "a3",
    timestamp: new Date(Date.now() - 9 * 24 * 3600 * 1000),
    eventType: "target_created",
    programId: "p1",
    targetId: "t2",
    userId: "u1",
    description: "Target \"api.acme.com\" (API) was added to program \"Acme Security Bounty\".",
  },
  {
    _id: "a4",
    timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000),
    eventType: "finding_created",
    programId: "p1",
    targetId: "t1",
    userId: "u2",
    description: "New Critical-severity finding created: \"SQL Injection in Search Endpoint\" on target \"acme.com\".",
  },
  {
    _id: "a5",
    timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000),
    eventType: "report_generated",
    programId: "p1",
    targetId: "t1",
    userId: "u2",
    description: "Vulnerability report generated for finding \"SQL Injection in Search Endpoint\" (AI Generated).",
  },
  {
    _id: "a6",
    timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000),
    eventType: "recon_imported",
    programId: "p1",
    targetId: "t1",
    userId: "u2",
    description: "Imported recon data for target \"acme.com\". Processed 25 entries (Unique: 18, Duplicates: 7).",
  }
);

module.exports = memDb;
