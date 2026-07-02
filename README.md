# 📦 DHL Incident Reporting & Resolution System 

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=flat&logo=mysql&logoColor=white)
![UiPath](https://img.shields.io/badge/UiPath-FA4616?style=flat&logo=uipath&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

> A full-stack web application designed to streamline unstructured incident reports for Customer Support teams. Integrates RPA (UiPath) to automate the ingestion of data from various sources.

---

## 🌟 Key Features

- **🤖 Automated Data Ingestion (RPA):** Integrated UiPath bot automatically scans external channels (like Google Drive or Email) and securely pushes unstructured incident data to the centralized API.
- **💻 Manual Operations Console:** A secure, intuitive React-based dashboard for Customer Support staff to manually draft, edit, and review incident reports.
- **📊 Workflow & Audit Trails:** Strict state transitions (`Draft` → `Reviewed` → `Published`) with comprehensive history logs tracking exactly *who* modified the status and *when*.
- **📁 Robust File Management:** Handles various evidence attachments (`.txt`, `.pdf`, `.png`, `.jpg`, `.docx`) natively inside the browser, equipped with file-duplication checks.
- **🔍 Advanced Search & Filtering:** Instantly filter high-volume records by status, tag, date range, creator, and keyword text search across the database.
- **✨ Corporate UI:** Clean, responsive, and professional design styled with Tailwind CSS, matching enterprise aesthetics and workflows.

---

## 🚀 Tech Stack

### Frontend
- **React (Vite)**
- **Tailwind CSS**
- **React Router**
- **Axios** (JWT Authenticated)

### Backend
- **Node.js & Express.js**
- **MySQL** (using `mysql2/promise`)
- **Multer** (for file uploads)
- **JSON Web Tokens (JWT) & bcrypt.js** (Authentication)

### Automation
- **UiPath Studio** (RPA Bot for data extraction and API consumption)

---

## 📋 Prerequisites

Before running this project, please ensure you have the following installed:
- **Node.js** (v16.x or higher)
- **MySQL Server** (v8.x or higher)
- **Git**
- *(Optional)* **UiPath Studio** (If you wish to test the RPA bot)

---

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/dhl-project.git
cd dhl-project
```

### 2. Database Setup
1. Open your MySQL client (e.g., MySQL Workbench, DBeaver, or CLI).
2. Create a new database named `dhl_incident_system`:
   ```sql
   CREATE DATABASE dhl_incident_system;
   ```
3. *Note: You will need to create the required tables (`users`, `incidents`, `status_history`). If you have a `.sql` dump file, import it here.*

### 3. Backend Configuration
1. Navigate to the project root:
   ```bash
   cd dhl-project
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory based on the following template:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=your_mysql_password
   DB_NAME=dhl_incident_system
   JWT_SECRET=your_super_secret_jwt_key
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   *(Server should now be running on `http://localhost:5000`)*

### 4. Frontend Configuration
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd dhl-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *(Frontend should now be accessible at `http://localhost:5173`)*

---

## 🤖 UiPath RPA Integration

This project includes a UiPath automation component designed to read files from external locations (such as the provided `dhl_incidents_drive` directory) and submit them to the backend API automatically.

To run the bot:
1. Ensure the Node.js backend is running.
2. Open the UiPath project inside UiPath Studio.
3. Configure the HTTP Request activities to point to `http://localhost:5000/api/incidents`.
4. Run the process to observe automated data entry into the system!

---

## 📸 Screenshots

*(Replace these placeholders with actual screenshots of your application)*

| Dashboard View | Incident Detail Viewer |
| :---: | :---: |
| <img src="https://via.placeholder.com/600x350.png?text=Dashboard+Screenshot" alt="Dashboard" width="100%"> | <img src="https://via.placeholder.com/600x350.png?text=Incident+Detail+Screenshot" alt="Viewer" width="100%"> |

---

## 🧑‍💻 About Me

Hi! I'm an aspiring Software Engineer/Developer currently seeking internship opportunities. I built this project to demonstrate my full-stack capabilities, system design thinking, and ability to integrate modern web technologies with RPA tools. 

- 💼 **LinkedIn:** [Your LinkedIn Profile](https://www.linkedin.com/in/danial-ihsan-mohd-nadhir-66635b3a8/)
- 🐙 **GitHub:** [Your GitHub Profile](https://github.com/DanSan0408e)
- ✉️ **Email:** san.dan0408@gmail.com

If you're a recruiter or hiring manager, I'd love to connect!
