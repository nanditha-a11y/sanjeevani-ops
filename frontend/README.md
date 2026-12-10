# 🏥 Sanjeevani Ops AI Command Center

### AI-Powered Hospital Operations Intelligence & Bed Turnover System

---

## 📌 About the Project

Sanjeevani Ops AI Command Center is a full-stack, AI-powered hospital operations management system designed to identify clinical and administrative bottlenecks, reduce discharge delays, improve bed availability, and coordinate activities across hospital departments in real time.

Often, a hospital bed remains occupied even when a patient is clinically ready for discharge due to pending diagnostic lab reports, insurance pre-authorizations, pharmacy clearance, or billing delays. This creates a cascading bottleneck that stalls emergency department (ED) admissions and inter-ward transfers.

Sanjeevani Ops bridges static hospital records with live operational intelligence, helping administrators pinpoint root causes, visualize downstream blast radius impacts, and execute human-in-the-loop interventions.

---

## 🎯 Problem Statement

Hospitals face operational bottlenecks due to:

- Delays in diagnostic and laboratory report turnarounds.
- Fragmented discharge, pharmacy, and itemized billing clearance processes.
- Pending insurance pre-authorizations and TPA escalations.
- Limited real-time visibility into ward bed availability and ED wait times.
- Siloed communication between clinical departments, labs, and administrative teams.
- Delayed emergency patient admissions caused by blocked bed turnover.

Traditional hospital information systems primarily store static records rather than providing the causal operational intelligence needed to resolve bottlenecks quickly.

---

## 💡 Our Solution

Sanjeevani Ops provides a centralized, full-stack command center backed by MongoDB and structured hospital datasets. It monitors live operations, maps causal chains across departments, and enables administrators to review and dispatch corrective actions.

---

## 🖥️ Application Preview

### 1. Login page
![Command Center](screenshots/login.png)

### 2. Executive ai
![Command Center](screenshots/executive_ai.png)

### 3. Navigation for that page
![Causal Analysis](screenshots/navigation.png)

### 4. Isolation Wards
![Action Center](screenshots/isolation_wards.png)

### 5. Ward & Bed Management
![Bed Management](screenshots/comman_wards.png)

### 5. Patient Details
![Discharge Management](screenshots/record.png)

### 6. Blood Drive
![Insurance Management](screenshots/blood_drives.png)

### 7. Departments
![Insurance Management](screenshots/departments.png)



---

## ✨ Key Features

- **AI-Powered Executive Command Center & Briefing:** Delivers an executive overview of hospital KPIs, ED wait times, active operational alerts, and time-horizon simulations via an interactive time slider.
- **Causal Bottleneck Analysis (CausalFlow):** Identifies the root cause of operational delays (such as discharge-blocking lab tests) and visualizes their downstream blast radius on bed turnover and emergency intake.
- **Human-in-the-Loop Action Center:** Enables administrators to review, prioritize, approve, and dispatch recommended operational actions with live queue management.
- **Ward, Bed & Lab Queue Management:** Monitors ward-level occupancy (`occupied`, `discharge_pending`, `available`), discharge readiness scores, and discharge-blocking diagnostic queues.
- **Department & Physician Workload Tracking:** Tracks clinical departments, triage priorities (P1/P2), doctor availability (On Duty, In OPD, On Call, On Leave), and physician caseload capacity (overloaded, balanced, available).
- **Multi-Stage Discharge & Billing Coordination:** Tracks 5-stage discharge milestones (Doctor Signoff, Pharmacy Check, Insurance Pre-Approval, Payment Cleared, Going Home), discharge types (regular, LAMA, transfer), and itemized billing clearance.
- **Insurance & TPA Pre-Authorization:** Monitors cashless, reimbursement, and enhancement claims, TPA deadlines, clinical escalation flags, and superintendent sign-offs.
- **Isolation Ward Telemetry:** Tracks negative/positive air pressure differentials (Pa), HEPA filter health, air-scrubbing countdown timers, and sanitization/PPE compliance checklists.
- **Blood Bank & Campaign Coordination:** Tracks critical blood inventory reserves (O-Negative, A-Positive, B-Positive), donor appointments, and targeted blood drive campaigns.
- **AI Operations Assistant:** Interactive assistant allowing staff to query live operational states, inspect patient records, and trigger supported workflows.
- **Role-Based Access & Record Recovery:** Supports role-scoped access (`hospital_admin`, `ward_doctor`, `lab_tech`, `tpa_officer`), patient feedback resolution tracking, and soft-deletion/restoration via a Trash archive.

---

## 🔄 How It Works

1. **Ingest & Monitor:** The backend seeds and serves structured hospital datasets (admissions, beds, diagnostics, discharges, staff schedules, appointments, ED wait times, and patient feedback) via REST APIs into the centralized Zustand store.
2. **Detect Bottlenecks:** The system flags anomalies such as overdue diagnostic tests blocking a pending discharge or overloaded physician queues.
3. **Analyze Causal Impact:** It traces how a delayed task impacts bed clearance readiness and downstream emergency admissions.
4. **Surface Briefing & Alerts:** The Command Center highlights urgency levels, blast-radius summaries, and recommended actions.
5. **Human-in-the-Loop Execution:** The administrator reviews the recommendation, approves the action, and updates bed, lab, billing, or patient states in real time.

### Example Scenario

An overdue diagnostic report delays the discharge clearance of a patient in a surgical ward bed. As a result, the bed remains in `discharge_pending` status, reducing available ward capacity for incoming emergency triage cases. Sanjeevani Ops flags the diagnostic test as a discharge blocker, visualizes the downstream impact, and allows the administrator to fast-track lab clearance and update discharge stages from a single interface.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18 & TypeScript | Component-based, type-safe user interface |
| Build Tool | Vite | Fast development server and production bundling |
| State Management | Zustand (`useOpsStore`) | Centralized client state synced with backend APIs |
| Styling & Motion | Tailwind CSS, PostCSS, Framer Motion | Responsive UI styling, layout transitions, and animations |
| Icons | Lucide React | Operational and clinical UI iconography |
| Backend | Node.js, Express 5 & TypeScript | RESTful API server for hospital operations state |
| Database & ODM | MongoDB & Mongoose 9 | Persistent storage for clinical, operational, and audit models |
| Data Seeding | Custom CSV Parser (`seed.ts`) | Parses hospital CSV datasets into MongoDB collections |
| Deployment | Vercel & Render | Frontend hosting (Vercel) and backend/service deployment (Render) |

---

## 📂 Project Structure

```plaintext
sanjeevani-ops/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts                 # MongoDB connection configuration
│   │   ├── models/
│   │   │   ├── Admin.ts              # AuthUser, AboutUs, and TrashRecord schemas
│   │   │   ├── Bed.ts                # Bed occupancy and itemized billing schema
│   │   │   ├── BloodBank.ts          # BloodInventory, Campaign, and Donor schemas
│   │   │   ├── Clinical.ts           # IsolationRoom, Department, Workload, ED & Discharge schemas
│   │   │   ├── Operations.ts         # Ward, LabTest, Alert, InsuranceClaim, Feedback schemas
│   │   │   └── Patient.ts            # Patient demographics, triage, and discharge stages
│   │   ├── routes/
│   │   │   └── opsRoutes.ts          # REST endpoints (/bootstrap, /patients, /beds, /claims, etc.)
│   │   ├── seed.ts                   # Seeds MongoDB from hospital CSV datasets
│   │   └── server.ts                 # Express server entry point & health check
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── public/
    │   └── data/                     # Hospital operational CSV datasets (admissions, beds, etc.)
    ├── screenshots/                  # Application preview screenshots
    ├── src/
    │   ├── api/
    │   │   └── opsApi.ts             # Frontend HTTP client for backend synchronization
    │   ├── components/               # Command Center, CausalFlow, Wards, Isolation, Discharge,
    │   │                             # Insurance, Blood Drives, Departments, AI Agent & Modals
    │   ├── data/
    │   │   ├── csvData.ts            # Client-side CSV parsing utilities
    │   │   └── mockData.ts           # Fallback and supplemental clinical data
    │   ├── store/
    │   │   └── useOpsStore.ts        # Global Zustand state store and action handlers
    │   ├── types/
    │   │   └── index.ts              # Shared TypeScript interfaces and domain types
    │   ├── App.tsx
    │   └── main.tsx
    ├── package.json
    ├── tailwind.config.js
    ├── vercel.json
    └── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+ recommended) and npm
- MongoDB (local instance or MongoDB Atlas connection string)
- Git

### Installation & Setup

**1. Clone the repository**

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_FOLDER>
```

**2. Configure and start the Backend**

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with your MongoDB connection URI:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/sanjeevani_ops
```

Seed the database with the hospital CSV datasets and start the backend server:

```bash
npm run seed
npm run dev
```

The backend API will be available at `http://localhost:5000` (health check at `/api/health`).

**3. Configure and start the Frontend**

Open a new terminal window, navigate to the `frontend/` directory, and install dependencies:

```bash
cd frontend
npm install
```

Ensure `frontend/.env` points to your backend API (if configured), then start the Vite development server:

```bash
npm run dev
```

**4. Open the application**

Visit the local URL displayed in your terminal, typically:

```plaintext
http://localhost:5173
```

---

## 🌟 Expected Impact

- **Faster Bed Turnover:** Surfaces hidden discharge blockers across labs, pharmacy, and billing to free up inpatient beds sooner.
- **Reduced ED Congestion:** Connects inpatient discharge readiness directly to emergency department wait-time relief.
- **Cross-Department Alignment:** Gives administrators, ward doctors, lab technicians, and TPA coordinators a shared operational view.
- **Accountable Automation:** Combines automated bottleneck detection with human-in-the-loop approval before dispatching operational changes.

---

## 🔮 Future Enhancements

- Real-time WebSocket / Socket.IO push updates across multi-user hospital terminals.
- HL7 / FHIR integration with live Electronic Health Record (EHR) and Laboratory Information Management Systems (LIMS).
- Live IoT sensor telemetry integration for negative-pressure isolation rooms and cold-chain blood storage.
- Predictive machine learning models to forecast discharge delays and ED surge windows hours in advance.
- Automated SMS/WhatsApp dispatch gateways for donor mobilization and discharge clearance alerts.

---

## 👥 Target Users

- Hospital Administrators & Medical Superintendents
- Ward Managers & Bed Control Coordinators
- Attending Physicians & Nursing Supervisors
- Diagnostic & Laboratory Operations Teams
- Billing, Finance & Insurance / TPA Desk Officers

---





## ⚠️ Disclaimer

This project is intended for demonstration. The datasets, simulated operational metrics, and AI-assisted workflow recommendations are for prototype evaluation and should not be used as validated clinical decision-making tools in live healthcare environments without proper regulatory compliance, security hardening, and clinical validation.

---

## 📄 License

This project is licensed under the MIT License. Add a `LICENSE` file to the repository root if distributing publicly.