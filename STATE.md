# System State: AI-Enhanced Incident Reporting & Resolution System

## 📌 Project Overview
A full-stack web application designed for DHL's Customer Support teams to ingest, manage, and resolve unstructured incident reports efficiently. The system currently features a robust manual workflow, file management, and status versioning, laying the groundwork for upcoming AI and RPA integrations.

---

## 📖 System Architecture & Detailed Workflow (Report Material)

### 1. Context & Problem Statement
DHL Customer Support handles a massive volume of unstructured incident reports daily—ranging from late deliveries to damaged parcels—across multiple inconsistent channels (Emails, Telegram, handwritten notes, etc.). This system centralizes, standardizes, and tracks the resolution progress of these incidents in a unified, secured web application.

### 2. Data Ingestion (Manual & Automated)
The system supports a dual-pronged approach to data ingestion:
*   **Manual Upload Console:** Staff can manually draft incidents via a secured React frontend. The form captures the incident title, source channel, raw text, priority level, custom tags, and file attachments. 
*   **RPA Automation (UiPath):** To streamline unstructured data collection, a UiPath bot scans external sources (e.g., Email, Google Drive) and automatically pushes incident data and files to the Express REST API using a dedicated RPA authentication token.

### 3. Backend Processing & Storage
*   **API Layer:** A Node.js/Express.js backend handles all business logic. It exposes secured JWT-protected routes (`/api/incidents`) for CRUD operations.
*   **Database:** A MySQL relational database stores the data across three core tables: `users` (authentication), `incidents` (core incident data, metadata like priority/tags, and file references), and `status_history` (audit logs).
*   **File Management:** File uploads (.txt, .pdf, .docx, .png, .jpg) are securely stored on the server's disk using `multer`. The database retains a hash/filename to link the physical file to the incident record. Duplication checks prevent identical files from being uploaded within a 14-day window.

### 4. Workflow Versioning & Audit Trails
Incidents follow a strict resolution pipeline: **Draft → Reviewed → Published**. 
Whenever an incident's status is mutated, the backend fires a trigger to record the change in the `status_history` table. This creates a comprehensive versioning timeline visible on the Incident Detail page, establishing an absolute audit trail of *who* altered the record and *when*.

### 5. Management Dashboard & User Interface
The React frontend (styled with Tailwind CSS to match DHL's corporate identity) serves as the Operations Console.
*   **Advanced Filtering (Req 5.1):** Management can filter the high volume of incidents instantly by **Status, Tag, Date Range (From/To), Creator,** and a live text search querying the title and raw content.
*   **Incident Detail Viewer:** Staff can view attached evidence directly in the browser (images, PDFs, text files) with fallback downloads for unsupported formats (like `.docx`). If the incident is not published, authorized users can toggle "Edit Mode" to modify raw content, update priority/tags, or replace the attached file evidence dynamically.

---

##  Development Phases Status

- [x] **Phase 1: Core Infrastructure (Mandatory)**
  - MySQL database initialized with `incidents`, `users`, and `status_history` tables.
  - Backend Express API built with protected CRUD routes.
  - JWT-based authentication system implemented for React frontend and future RPA bot.

- [x] **Phase 2: Management Dashboard & Workflow (Mandatory)**
  - React dashboard built with search and advanced filtering (by status).
  - Workflow logic integrated via `PATCH` routes (Draft → Reviewed → Published).
  - Manual ingestion API ready for handling multiple file types.

- [x] **Phase 3: File Management & Incident Detail Viewer**
  - Detailed Incident Viewer page built (`IncidentDetail.jsx`).
  - Backend integrated with `multer.diskStorage` to preserve file extensions securely.
  - Frontend previewer supports native rendering of `.png`, `.jpg`, `.txt`, and `.pdf` files, with download fallbacks for `.docx`.
  - Inline CRUD operations: Seamless editing of titles, content, metadata (tags, priority), and replacing/removing file attachments.

- [-] **Phase 4: AI Integration (Skipped / Shifted to Manual)**
  - *Status:* Out of scope. Replaced with manual metadata ingestion (Priority, Tags) within the Upload and Edit UI to fulfill Scenario 2 requirements without LLM dependencies.

- [x] **Phase 5: RPA Component**
  - UiPath bot developed to scan external channels.
  - Automated submission of incidents to the backend API using RPA JWT tokens.

- [x] **Phase 6: Advanced Dashboard Features & Polish**
  - Clean, professional, DHL-branded corporate UI using Tailwind CSS.
  - Viewer Page fully searchable and filterable by tag, date, creator, and status (Fulfills Req 5.1).
  - Comprehensive Versioning History Timeline displaying exactly who changed status states and when.

---

## 💻 Tech Stack & Architecture

### **Frontend**
- **Framework:** React (built with Vite)
- **Styling:** Tailwind CSS (Corporate DHL aesthetic: Yellow, Whites, Grays, Status Badges)
- **Routing:** `react-router-dom`
- **HTTP Client:** `axios` (with JWT token injection in headers)

### **Backend**
- **Runtime:** Node.js with Express.js
- **Database:** MySQL (using `mysql2/promise` for async DB queries)
- **File Uploads:** `multer` (saving to local `/uploads` directory)
- **Authentication:** Custom JWT Middleware (`x-auth-token`)

---

## 📂 Key System Components

### 1. Dashboard (`Dashboard.jsx`)
- Fetches all incidents securely.
- Displays a clean data table with dynamic action buttons based on current state.
- Live search by Title/Content, and advanced filtering by Status, Tag, Date range, and Creator.
- Handles instant status mutations and deletion.

### 2. Incident Detail Viewer (`IncidentDetail.jsx`)
- Fetches single incident data and full `status_history` logs.
- Conditional rendering for Read Mode vs. Edit Mode.
- **Edit Mode:** Modifies Title, Content, Tags, Priority, and utilizes a `FormData` object to upload new files or remove existing ones dynamically.
- **File Viewer:** Uses `<img>` for images, `<iframe>` for PDFs/Text, and fallback prompts for unrenderable types.

### 3. Backend Routes (`routes/incidents.js` & `controllers/incidentController.js`)
- `GET /`: Retrieves all incidents (supports search/filter queries).
- `GET /:id`: Retrieves single incident + history logs.
- `POST /`: Creates a new incident (supports `multipart/form-data`).
- `PUT /:id`: Updates title, content, and file attachments dynamically.
- `PATCH /:id/status`: Mutates workflow state and records to history timeline.
- `DELETE /:id`: Safely purges incident and its associated history.

---

**Next Recommended Action:** System is feature-complete. Proceed with building the Management Analytics/Reporting UI or wrapping up project documentation.