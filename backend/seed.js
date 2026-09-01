require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./src/models/User");
const Program = require("./src/models/Program");
const Target = require("./src/models/Target");
const ReconRecord = require("./src/models/ReconRecord");
const Finding = require("./src/models/Finding");
const Report = require("./src/models/Report");
const ActivityLog = require("./src/models/ActivityLog");
const Notification = require("./src/models/Notification");

const seedDatabase = async () => {
  try {
    const connUri = process.env.MONGODB_URI || process.env.MONGO_URL || "mongodb://127.0.0.1:27017/reconhub";
    console.log(`Connecting to MongoDB at: ${connUri}`);
    await mongoose.connect(connUri);
    console.log("Connected to MongoDB successfully.");

    // Clear existing data
    console.log("Cleaning existing collections...");
    await User.deleteMany({});
    await Program.deleteMany({});
    await Target.deleteMany({});
    await ReconRecord.deleteMany({});
    await Finding.deleteMany({});
    await Report.deleteMany({});
    await ActivityLog.deleteMany({});
    console.log("Collections cleared.");

    // 1. Create Users
    console.log("Seeding users...");
    const adminPasswordHash = await bcrypt.hash("admin123", 10);
    const researcherPasswordHash = await bcrypt.hash("researcher123", 10);

    const admin = await User.create({
      name: "Admin User",
      email: "admin@reconhub.ai",
      password: adminPasswordHash,
      role: "admin",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=admin",
    });

    const researcher = await User.create({
      name: "Alex Researcher",
      email: "alex@reconhub.ai",
      password: researcherPasswordHash,
      role: "researcher",
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=alex",
    });
    console.log("Users seeded.");

    // 2. Create Programs
    console.log("Seeding programs...");
    const p1 = await Program.create({
      name: "Acme Security Bounty",
      company: "Acme Corp",
      platform: "HackerOne",
      URL: "https://hackerone.com/acme",
      scope: "*.acme.com, api.acme.com, staging.acme.com",
      status: "Active",
      priority: "Critical",
      rewardRange: "$100 - $5,000",
      notes: "Primary testing targets. Focus on subdomains and misconfigurations.",
    });

    const p2 = await Program.create({
      name: "NovaCloud Bug Bounty",
      company: "NovaCloud Inc",
      platform: "Bugcrowd",
      URL: "https://bugcrowd.com/novacloud",
      scope: "*.novacloud-api.com, novacloud-portal.com",
      status: "Active",
      priority: "High",
      rewardRange: "$200 - $8,000",
      notes: "Cloud infrastructure assessment. IDORs and SSRFs are highly valued.",
    });

    const p3 = await Program.create({
      name: "Example Labs Disclosure",
      company: "Example Labs",
      platform: "Intigriti",
      URL: "https://intigriti.com/example-labs",
      scope: "examplelabs.io, *.examplelabs.io",
      status: "Paused",
      priority: "Medium",
      rewardRange: "Points Only",
      notes: "Vulnerability disclosure program for research projects.",
    });
    console.log("Programs seeded.");

    // 3. Create Targets
    console.log("Seeding targets...");
    const t1 = await Target.create({
      programId: p1._id,
      domain: "acme.com",
      type: "Domain",
      scope: "In-Scope",
      status: "Active",
      notes: "Main web application.",
    });

    const t2 = await Target.create({
      programId: p1._id,
      domain: "api.acme.com",
      type: "API",
      scope: "In-Scope",
      status: "Active",
      notes: "REST API endpoints. Authenticated traffic only.",
    });

    const t3 = await Target.create({
      programId: p1._id,
      domain: "staging.acme.com",
      type: "Subdomain",
      scope: "In-Scope",
      status: "Monitored",
      notes: "Internal staging server.",
    });

    const t4 = await Target.create({
      programId: p2._id,
      domain: "novacloud-portal.com",
      type: "Domain",
      scope: "In-Scope",
      status: "Active",
      notes: "Main customer dashboard.",
    });

    const t5 = await Target.create({
      programId: p2._id,
      domain: "api.novacloud-api.com",
      type: "API",
      scope: "In-Scope",
      status: "Active",
      notes: "Backend cloud API.",
    });

    const t6 = await Target.create({
      programId: p2._id,
      domain: "192.168.100.15",
      type: "IP",
      scope: "In-Scope",
      status: "Monitored",
      notes: "Target edge router.",
    });

    const t7 = await Target.create({
      programId: p3._id,
      domain: "examplelabs.io",
      type: "Domain",
      scope: "In-Scope",
      status: "Active",
      notes: "Main research site.",
    });

    const t8 = await Target.create({
      programId: p3._id,
      domain: "dev.examplelabs.io",
      type: "Subdomain",
      scope: "Out-of-Scope",
      status: "Archived",
      notes: "Legacy development box.",
    });
    console.log("Targets seeded.");

    // 4. Create ReconRecords
    console.log("Seeding recon records...");
    const reconVals = [
      { value: "admin.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "blog.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "vpn.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "mail.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "dev.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "gitlab.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "metrics.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "status.acme.com", targetId: t1._id, programId: p1._id, type: "Subdomain" },
      { value: "10.0.1.5", targetId: t3._id, programId: p1._id, type: "IP" },
      { value: "10.0.1.10", targetId: t3._id, programId: p1._id, type: "IP" },
      { value: "beta.novacloud-portal.com", targetId: t4._id, programId: p2._id, type: "Subdomain" },
      { value: "internal.novacloud-portal.com", targetId: t4._id, programId: p2._id, type: "Subdomain" },
      { value: "kube.novacloud-portal.com", targetId: t4._id, programId: p2._id, type: "Subdomain" },
      { value: "grafana.novacloud-portal.com", targetId: t4._id, programId: p2._id, type: "Subdomain" },
      { value: "https://api.novacloud-api.com/v1/auth", targetId: t5._id, programId: p2._id, type: "URL" },
      { value: "https://api.novacloud-api.com/v1/users", targetId: t5._id, programId: p2._id, type: "URL" },
      { value: "https://api.novacloud-api.com/v1/status", targetId: t5._id, programId: p2._id, type: "URL" },
      { value: "192.168.100.20", targetId: t6._id, programId: p2._id, type: "IP" },
      { value: "test.examplelabs.io", targetId: t7._id, programId: p3._id, type: "Subdomain" },
      { value: "doc.examplelabs.io", targetId: t7._id, programId: p3._id, type: "Subdomain" },
      { value: "files.examplelabs.io", targetId: t7._id, programId: p3._id, type: "Subdomain" },
      { value: "stage.examplelabs.io", targetId: t7._id, programId: p3._id, type: "Subdomain" },
    ];

    for (const rv of reconVals) {
      await ReconRecord.create({
        targetId: rv.targetId,
        programId: rv.programId,
        value: rv.value,
        type: rv.type,
        source: "Subfinder",
        status: "Active",
      });
    }
    console.log("Recon records seeded.");

    // 5. Create Findings
    console.log("Seeding findings...");
    const f1 = await Finding.create({
      title: "SQL Injection in Search Endpoint",
      targetId: t1._id,
      programId: p1._id,
      severity: "Critical",
      description: "The 'q' parameter in the main search bar on acme.com is vulnerable to union-based SQL injection, allowing unauthenticated database extraction.",
      impact: "Unauthenticated remote database compromise. Attacker can access sensitive user data, admin hashes, and session tokens.",
      evidence: "Payload: `search?q=1' UNION SELECT username, password FROM users-- -` returned database rows.",
      affectedEndpoint: "/search?q=",
      reproductionSteps: "1. Navigate to https://acme.com/search\n2. Enter the union payload into the search field.\n3. Observe database output printed to the screen.",
      remediation: "Implement parameterized queries and robust input validation or use an ORM.",
      status: "Open",
    });

    const f2 = await Finding.create({
      title: "Broken Object Level Authorization (BOLA) in API",
      targetId: t2._id,
      programId: p1._id,
      severity: "High",
      description: "An authenticated user can fetch billing statements of any other user by modifying the `statement_id` path parameter in the API.",
      impact: "Direct access to billing details, names, addresses, and credit card last 4 digits of all customers.",
      evidence: "GET /api/v1/billing/statement/99120 returned data of user 551 instead of the authenticated session owner.",
      affectedEndpoint: "/api/v1/billing/statement/:id",
      reproductionSteps: "1. Log into your account on Acme Corp.\n2. Note the API call to fetch your invoice.\n3. Change the statement ID in Burp Suite to another customer ID.\n4. Observe the statement data is returned successfully.",
      remediation: "Implement user-ownership checks in the controller layer before fetching DB records.",
      status: "Reported",
    });

    const f3 = await Finding.create({
      title: "Server-Side Request Forgery (SSRF) on NovaCloud Portal",
      targetId: t4._id,
      programId: p2._id,
      severity: "Critical",
      description: "The custom dashboard profile picture upload allows supplying a remote URL. The backend fetches this URL directly without validation, permitting SSRF against the cloud metadata service.",
      impact: "Access to private cloud metadata server and IAM credentials, potentially leading to full cluster takeover.",
      evidence: "Inputting `http://169.254.169.254/latest/meta-data/` returns AWS metadata content.",
      affectedEndpoint: "/profile/upload-url",
      reproductionSteps: "1. Navigate to Profile settings.\n2. Click Upload via URL.\n3. Supply AWS metadata IP.\n4. Observe response body containing AWS credentials.",
      remediation: "Validate remote URLs against an allowed list, disable redirect following, and run metadata service in secure v2 mode.",
      status: "Open",
    });

    const f4 = await Finding.create({
      title: "Cross-Site Scripting (XSS) on Acme Staging",
      targetId: t3._id,
      programId: p1._id,
      severity: "Medium",
      description: "Reflected Cross-Site Scripting is present in the `err` query parameter of staging.acme.com/error page.",
      impact: "Execution of arbitrary JavaScript in user context, allowing session hijacking via cookie theft.",
      evidence: "URL: `https://staging.acme.com/error?err=<script>alert(origin)</script>` launches pop-up.",
      affectedEndpoint: "/error?err=",
      reproductionSteps: "1. Load the payload link in Chrome.\n2. Observe the alert dialog demonstrating execution.",
      remediation: "Apply proper HTML entity encoding on user inputs before rendering.",
      status: "Draft",
    });

    const f5 = await Finding.create({
      title: "Weak CORS Policy on API portal",
      targetId: t5._id,
      programId: p2._id,
      severity: "Medium",
      description: "The CORS configuration header `Access-Control-Allow-Origin` is set to echo back any value from the client `Origin` header with `Access-Control-Allow-Credentials: true`.",
      impact: "Malicious websites can issue cross-origin requests to read private account details of authenticated visitors.",
      evidence: "Response contains `Access-Control-Allow-Origin: http://evil.com` and `Access-Control-Allow-Credentials: true`.",
      affectedEndpoint: "/api/novacloud-api.com",
      reproductionSteps: "1. Issue API request with `Origin: http://evil.com`.\n2. Observe CORS headers echoed back in response.",
      remediation: "Only permit trusted subdomains in the CORS origin configurations, never reflect arbitrary strings.",
      status: "Open",
    });

    const f6 = await Finding.create({
      title: "Information Disclosure via Open Git Directory",
      targetId: t7._id,
      programId: p3._id,
      severity: "High",
      description: "The `.git` directory on examplelabs.io is exposed and accessible to the public, letting researchers reconstruct the source code repository.",
      impact: "Full source code exposure, revealing database credentials, API keys, and internal documentation.",
      evidence: "Accessing `https://examplelabs.io/.git/config` succeeds.",
      affectedEndpoint: "/.git/",
      reproductionSteps: "1. Curl the git config file on target.\n2. Observe file download.",
      remediation: "Configure the webserver (Nginx/Apache) to deny access to dotfiles and directories.",
      status: "Open",
    });

    const f7 = await Finding.create({
      title: "Subdomain Takeover on status.acme.com",
      targetId: t1._id,
      programId: p1._id,
      severity: "High",
      description: "status.acme.com points to a non-existent Github Pages domain via a CNAME record, allowing any user to claim the domain.",
      impact: "Phishing, session fixation, and cookies stealing by hosting a malicious page under acme.com subdomain.",
      evidence: "CNAME `acmestatus.github.io` returns 404.",
      affectedEndpoint: "status.acme.com",
      reproductionSteps: "1. Dig the subdomain status.acme.com.\n2. Verify it points to GitHub pages and is unclaimed.",
      remediation: "Remove the stale DNS CNAME entry.",
      status: "Resolved",
    });

    const f8 = await Finding.create({
      title: "Unencrypted Admin Login Portal over HTTP",
      targetId: t6._id,
      programId: p2._id,
      severity: "Low",
      description: "The router's admin portal is accessible over HTTP on port 80 without SSL enforcement.",
      impact: "Credentials can be intercepted in cleartext via MITM on local network paths.",
      evidence: "Port 80 is listening and returns the login page without redirection to HTTPS.",
      affectedEndpoint: "http://192.168.100.15/login",
      reproductionSteps: "1. Open http link in browser.\n2. See login form rendered over HTTP.",
      remediation: "Enforce redirection to port 443 with HTTPS and apply HSTS headers.",
      status: "Closed",
    });
    console.log("Findings seeded.");

    // 6. Create Reports
    console.log("Seeding reports...");
    await Report.create({
      title: "Vulnerability Report: SQL Injection in Search Endpoint",
      findingId: f1._id,
      targetId: t1._id,
      programId: p1._id,
      vulnerabilityType: "SQL Injection",
      severity: "Critical",
      reportContent: `# Executive Summary\nA Union-based SQL Injection was discovered in acme.com...`,
      isAIGenerated: true,
      status: "Draft",
    });

    await Report.create({
      title: "Vulnerability Report: SSRF on NovaCloud Portal",
      findingId: f3._id,
      targetId: t4._id,
      programId: p2._id,
      vulnerabilityType: "Server-Side Request Forgery",
      severity: "Critical",
      reportContent: `# Executive Summary\nAn SSRF was discovered on novacloud-portal.com...`,
      isAIGenerated: true,
      status: "Draft",
    });

    await Report.create({
      title: "Vulnerability Report: BOLA in API",
      findingId: f2._id,
      targetId: t2._id,
      programId: p1._id,
      vulnerabilityType: "BOLA",
      severity: "High",
      reportContent: "# BOLA Report\n\nUnder investigation.",
      isAIGenerated: false,
      status: "Submitted",
    });

    await Report.create({
      title: "Vulnerability Report: Information Disclosure",
      findingId: f6._id,
      targetId: t7._id,
      programId: p3._id,
      vulnerabilityType: "Info Disclosure",
      severity: "High",
      reportContent: "# Open Git Repo\n\nNeeds review.",
      isAIGenerated: false,
      status: "Draft",
    });

    await Report.create({
      title: "Vulnerability Report: Subdomain Takeover",
      findingId: f7._id,
      targetId: t1._id,
      programId: p1._id,
      vulnerabilityType: "Subdomain Takeover",
      severity: "High",
      reportContent: "# Takeover Report\n\nResolved.",
      isAIGenerated: true,
      status: "Archived",
    });
    console.log("Reports seeded.");

    // 7. Seed Activity Logs
    console.log("Seeding activity logs...");
    await ActivityLog.create({
      eventType: "program_created",
      programId: p1._id,
      userId: admin._id,
      description: `Program "Acme Security Bounty" was created by Admin User.`,
    });

    await ActivityLog.create({
      eventType: "target_created",
      programId: p1._id,
      targetId: t1._id,
      userId: admin._id,
      description: `Target "acme.com" (Domain) was added to program "Acme Security Bounty".`,
    });

    await ActivityLog.create({
      eventType: "target_created",
      programId: p1._id,
      targetId: t2._id,
      userId: admin._id,
      description: `Target "api.acme.com" (API) was added to program "Acme Security Bounty".`,
    });

    await ActivityLog.create({
      eventType: "finding_created",
      programId: p1._id,
      targetId: t1._id,
      userId: researcher._id,
      description: `New Critical-severity finding created: "SQL Injection in Search Endpoint" on target "acme.com".`,
    });

    await ActivityLog.create({
      eventType: "report_generated",
      programId: p1._id,
      targetId: t1._id,
      userId: researcher._id,
      description: `Vulnerability report generated for finding "SQL Injection in Search Endpoint" (AI Generated).`,
    });

    await ActivityLog.create({
      eventType: "recon_imported",
      programId: p1._id,
      targetId: t1._id,
      userId: researcher._id,
      description: `Imported recon data for target "acme.com". Processed 25 entries (Unique: 18, Duplicates: 7).`,
    });
    console.log("Activity logs seeded.");

    // 8. Seed Notifications
    console.log("Seeding notifications...");
    await Notification.create({
      userId: admin._id,
      title: "Welcome to ReconHub AI",
      message: "Your command center is operational. Begin by deploying target programs.",
      type: "SYSTEM",
      read: true,
      link: "/programs",
    });

    await Notification.create({
      userId: researcher._id,
      title: "Critical Finding Detected",
      message: "New Critical-severity finding created: SQL Injection in Search Endpoint.",
      type: "FINDING_CREATED",
      read: false,
      link: "/findings",
    });

    await Notification.create({
      userId: researcher._id,
      title: "AI Report Compiled",
      message: "Vulnerability report generated for finding SQL Injection in Search Endpoint.",
      type: "REPORT_SAVED",
      read: false,
      link: "/reports",
    });
    console.log("Notifications seeded.");

    console.log("Database seeded successfully!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedDatabase();
