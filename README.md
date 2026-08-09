# ReconHub AI: AI-Powered Bug Bounty Command Center

**ReconHub AI** is an academic cybersecurity prototype and SaaS-style workspace designed to centralize, sanitize, and automate the bug bounty reconnaissance and vulnerability reporting workflow. It solves the fragmentation problem for security researchers by providing a single command center to manage programs, track targets, parse recon files, sanitize data, manage findings, and securely generate professional Markdown reports using OpenAI.

---

## Architecture & Tech Stack

### Backend
- **Node.js & Express.js**: Fast, minimalist web framework.
- **REST APIs**: Organized routing separating concerns for Auth, Programs, Targets, Recon, Findings, Reports, and Activities.
- **JWT Authentication**: Secure stateless sessions with password hashing via `bcryptjs`.
- **MongoDB & Mongoose**: Object modeling for user profiles, programs, targets, recon records, findings, and reports.
- **Deduplication Engine**: Built-in file parser supporting TXT, CSV, and JSON formats with advanced whitespace trimming, domain normalization, and database collision detection.
- **In-Memory Fallback (`memDb.js`)**: A complete, pre-seeded local database fallback state that guarantees 100% interactive CRUD, parsing, sanitization, and report compiling even if MongoDB is offline or unavailable.

### Frontend
- **React & TypeScript**: Robust, typed user interface components.
- **Vite & Tailwind CSS v4**: Blazing-fast hot module replacement, coupled with dark-first cybersecurity styling, custom scrollbars, and high information density.
- **Recharts**: Beautiful, responsive, and animated Area, Pie, and Bar charts mapping real-time telemetry indicators.
- **Lucide Icons**: Futuristic, minimal iconography.

---

## Directory Structure

```
/reconhub-ai
  /client               # Frontend React Application
    /src
      /components       # Reusable UI primitives (Button, Modal, Badge, Toast, etc.)
      /context          # AuthContext managing session tokens and clearance levels
      /layouts          # Command Center collapsible Sidebar & Topbar
      /pages            # Dashboard, Programs, Targets, Recon, Sanitizer, Findings, Reports, Intel, Settings
      /services         # Axios API network interceptor
      /types            # TypeScript declarations
      /utils            # Formatting and helper utilities
  /backend              # Backend Express Node Application
    /src
      /config           # Environment and server configs
      /controllers      # Auth, Program, Target, Recon, Finding, Report, Dashboard, and Activity controllers
      /db               # Mongoose MongoDB connection & In-Memory memDb fallback database
      /middleware       # JWT token verification and Role-based access validation
      /models           # User, Program, Target, ReconRecord, Finding, Report, and ActivityLog models
      /routes           # Modular Router namespaces
    server.js           # Server boot entry point
    seed.js             # High-quality database seeding script
```

---

## Environment Variables

### Backend Configuration (`/backend/.env`)
Create a `.env` file under `/backend`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/reconhub
JWT_SECRET=super_reconhub_cybersec_secret_key_2026
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
CLIENT_URL=http://localhost:5173
```

### Frontend Configuration (`/client/.env`)
Create a `.env` file under `/client`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Getting Started

### 1. Backend Server Setup
From the repository root, install the dependencies and boot up the server:
```bash
cd backend
npm install
npm run dev
```
To seed the MongoDB database with realistic demo data, run:
```bash
npm run seed
```
*Note: If MongoDB is offline, the backend continues running flawlessly in in-memory simulation mode, pre-populated with 3 programs, 8 targets, 22 subdomains, 8 findings, and 5 reports.*

### 2. Frontend client Setup
From the repository root, install dependencies and boot up Vite:
```bash
cd client
npm install
npm run dev
```
Navigate to `http://localhost:5173` to access the ReconHub AI portal.

---

## API Overview

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register new operator terminal node | Public |
| **POST** | `/api/auth/login` | Authenticate operator passphrase | Public |
| **GET** | `/api/auth/me` | Fetch active operator profile metrics | Protected |
| **GET** | `/api/programs` | Get registered programs list | Protected |
| **POST** | `/api/programs` | Deploy new target program | Protected |
| **PUT** | `/api/programs/:id` | Modify program parameters | Protected |
| **DELETE** | `/api/programs/:id` | Decommission program & associated assets | Protected |
| **GET** | `/api/targets` | Get scoped asset domains list | Protected |
| **POST** | `/api/targets` | Catalog new target asset domain/IP/URL | Protected |
| **POST** | `/api/recon/upload` | Parse and map subdomain files (.txt/.csv/.json) | Protected |
| **POST** | `/api/recon/sanitize` | Deduplicate and lowercase pasted text listings | Protected |
| **POST** | `/api/reports/generate` | Compile AI bug bounty markdown report draft | Protected |
| **GET** | `/api/activity` | Poll real-time logstream activity logs | Protected |
| **GET** | `/api/dashboard/stats` | Aggregate dashboard KPIs and Recharts datasets | Protected |

---

## Core Workflows

### 1. Ingestion & Deduplication
- Go to the **Recon Workspace** page.
- Select a target asset coordinate (e.g. `acme.com`).
- Upload a file containing subdomain findings.
- The deduplication parser immediately strips duplicate items, filters invalid domains or IPs, compares new findings against existing database records, logs the action in the Activity stream, and displays the exact compression ratio.

### 2. Dedicated text Sanitization
- Navigate to the **Dedicated Sanitizer** page.
- Paste dirty coordinates listings directly or drop files.
- Click **Run Sanitizer Engine** to view Side-by-Side statistics.
- Export results directly using **Copy to Clipboard** or download clean `.txt`, `.csv`, or `.json` payloads instantly.

### 3. Vulnerability Findings and Secure AI Reports
- Under **Findings**, create or select an identified vulnerability (e.g., SQL Injection, SSRF).
- Click **Generate AI Report** to send authenticated findings telemetry to the server.
- The backend queries OpenAI securely using the system prompt, instructing it never to fabricate credentials, CVEs, or screenshots, and fallback to high-quality template blocks if evidence is missing.
- Edit the resulting draft in-place, save changes, copy, or download the clean Markdown report suitable as a bug bounty draft.

---

## Security Notes
- **Clearance Guards**: JWT Bearer validation occurs on every api query.
- **Credential Protection**: Node password hashes are computed securely using 10-rounds salt factor via `bcryptjs`.
- **API Shielding**: OpenAI keys are kept securely in server environmental variables and never leaked to browser network inspect headers.
- ReconHub AI does *not* execute automated active scanning, port testing, or server exploitation. It is strictly an administrative workspace for authorized research telemetry.

---

## Future Scope
- **Nuclei Core Ingestion**: Run and parse automated nuclei template scans directly.
- **CVE Mapper**: Integrate discovered services with the National Vulnerability Database.
- **Multi-Node Collaboration**: Real-time collaborative drafting and group peer-review directories.
