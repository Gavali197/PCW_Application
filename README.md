<div align="center">

# 🎓 Campus Placement Management Portal

**A full-stack MERN platform unifying Students, Placement Committee members, and SuperAdmins with automated eligibility verification, Excel reporting, and a shared interview discussion hub.**

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![SheetJS](https://img.shields.io/badge/Excel_Export-xlsx-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white)

[Features](#-key-features) • [Screenshots](#-screenshots) • [Architecture](#-database--architecture) • [API Routes](#-api-endpoints) • [Setup](#-getting-started)

</div>

---

## 📌 Overview

Campus placement workflows often break down across scattered emails, static Google Forms, and manual spreadsheets. This **Campus Placement Management Portal** centralizes the entire recruitment lifecycle into one role-based web application:

- **Automated Policy Lock:** Checks student verification status, CGPA cutoff, active backlogs, eligible branches, and prior placement status before allowing an application.
- **Role-Based Access Control (RBAC):** Dedicated dashboards and permissions for **Students**, **Placement Committee**, and **SuperAdmins**.
- **Accountable Administration:** Built-in audit logging, cascading record cleanup on delete, and formatted `.xlsx` applicant reports with recruiter metadata.

---

## ✨ Key Features

### 👨‍🎓 Student Dashboard
- **Profile Management & Photo Upload:** Complete academic profile (10th/12th marks, CGPA, active backlogs, branch, contact details, internship info, resume link) with local **Multer** profile picture uploads (`JPG`, `PNG`, `WEBP`, up to 2 MB).
- **Blog-Style Job Board:** Full-width vertical drive feed showing CTC, deadlines, eligibility rules, expandable job descriptions, placement coordinator contact info, and one-click applying.
- **Smart Discovery & Eligibility Badges:** Search by company/role/branch, filter tabs (`Open Now`, `Eligible for Me`, `Applied`, `All Drives`, `Closed`), sorting (`Deadline`, `CTC`, `Recently Posted`), and live eligibility indicators.
- **My Applications:** Track submitted applications and live selection statuses (`Applied`, `Shortlisted`, `Placed`, etc.) with application dates.

### 🧑‍💼 Placement Committee Dashboard
- **Company Directory:** Register recruiting companies along with HR contact names, phone numbers, and emails.
- **Post Job Drive:** Structured drive creation form with a highlighted Policy Lock section, interactive branch quick-pick chips (`BTech CS`, `BTech IT`, `MSc ICT`, `MCA`, `BCA`, `BSc IT`), and deadline configuration.
- **Verify Students:** Review and approve or reject submitted student academic profiles.
- **Applicant Tracking & Excel Export:** Manage round shortlisting and export formatted **`.xlsx`** reports featuring:
  - Merged **Company Name** banner row and **HR Name & Phone** subtitle
  - 11 structured student columns: `Sr No`, `Name`, `Phone`, `Address`, `Branch`, `10th Marks`, `12th Marks`, `CGPA`, `Last Sem CGPA`, `Backlogs`, and `Resume Link`

### 🛡️ SuperAdmin Dashboard
- **System Overview:** Portal-wide metrics and administrative control panel.
- **Manage Jobs & Students:** Full CRUD operations with View, Edit, and Delete modals plus cascading cleanup of linked applications and user records.
- **Manage Committee:** Provision and manage placement coordinator accounts.
- **System Audit Logs:** Tracks verifications, rejections, and application status updates with timestamps, actor emails, record links, and **CSV export**.

### 🤝 Shared Cross-Role Modules
- **Discussion & Blogs Forum:** Unified community feed across all three roles for sharing interview experiences, selection processes, preparation tips, and drive announcements. Includes keyword search, company dropdown, category pill filters, sorting (`Newest`, `Most Helpful`, `Most Discussed`), collapsible `Read more` cards, `Helpful` likes, threaded comments, and author/SuperAdmin delete controls.
- **Notification Bell:** Integrated directly inside the classic slate sidebar across dashboards for drive and status alerts.
- **Authentication & Account Settings:** Split-panel Login & Student Registration UI with show/hide password toggles, password strength indicator, confirm-password validation, and profile photo updates across roles.

---

## 📸 Screenshots

> Upload your screenshots into the `screenshots/` directory of this repository using the filenames below so they render automatically on GitHub.

### 🔐 Authentication
<p align="center">
  <img width="959" height="539" alt="Screenshot 2026-12-17 012750" src="https://github.com/user-attachments/assets/d3db0abb-36b5-4796-bdab-4551faf7073b" />
 <img width="959" height="539" alt="Screenshot 2026-12-17 012829" src="https://github.com/user-attachments/assets/54747f5a-e8e0-4cb5-83d7-df9aa95eede6" />
</p>

### 💼 Student Job Board & Community Forum
<table>
  <tr>
    <td width="50%" align="center">
   <img width="959" height="538" alt="Screenshot 2026-12-17 013037" src="https://github.com/user-attachments/assets/1843ed59-9616-4d06-a547-ff17c9a27c22" />
     <img width="959" height="539" alt="Screenshot 2026-12-17 013048" src="https://github.com/user-attachments/assets/dc68368d-06cc-43e2-87d8-0a02550e9841" />
    <img width="959" height="539" alt="Screenshot 2026-12-17 013508" src="https://github.com/user-attachments/assets/9f914cec-9a29-48d8-b594-a8c01a961e77" />
      <br /><sub><b>Student Job Board</b> — Full-width drive feed, eligibility badges & quick apply</sub>
    </td>
  </tr>
</table>

### 🏢 Committee & SuperAdmin Operations
<table>
  <tr>
    <td width="50%" align="center">
<img width="959" height="539" alt="Screenshot 2026-12-17 013705" src="https://github.com/user-attachments/assets/2f043260-4cb2-401f-a91e-bb01147c2397" />
     <img width="959" height="539" alt="Screenshot 2026-12-17 012922" src="https://github.com/user-attachments/assets/060e183c-9b19-4a01-a296-f877d66014b1" />
      <br /><sub><b>Company Directory</b> — Register recruiters & HR contact details</sub>
    </td>
    <td width="50%" align="center">
<img width="959" height="539" alt="Screenshot 2026-12-17 013048" src="https://github.com/user-attachments/assets/88ddbbee-7c89-42d1-949f-d8c6d5b73915" />
      <br /><sub><b>System Audit Logs</b> — Track verifications & status updates with CSV export</sub>
    </td>
  </tr>
</table>

<!-- Uncomment these blocks once you add the extra screenshots
### 📝 Drive Posting & Applicant Export
<table>
  <tr>
    <td width="50%" align="center">
      <img src="./screenshots/create-job-drive.png" alt="Post a New Job Drive" />
      <br /><sub><b>Post Job Drive</b> — Policy Lock eligibility & branch chips</sub>
    </td>
    <td width="50%" align="center">
      <img src="./screenshots/applicant-tracking.png" alt="Applicant Tracking and Excel Export" />
      <br /><sub><b>Applicant Tracking</b> — Round updates & formatted .xlsx export</sub>
    </td>
  </tr>
</table>
-->

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, React Router, Context API, Axios, Modular Scoped CSS (`Auth.css`, `Sidebar.css`, `JobBoard.css`, `DiscussionForum.css`, `CreateJobDrive.css`) |
| **Backend** | Node.js, Express.js (REST API) |
| **Database** | MongoDB, Mongoose ODM |
| **Auth & Security** | JSON Web Tokens (JWT), Role-Based Access Control (RBAC) |
| **File Uploads** | Multer (profile pictures stored under `server/uploads/profiles` and served statically) |
| **Data Exports** | `xlsx` (SheetJS) for formatted Excel sheets, CSV export for Audit Logs |

---

## 🗄️ Database & Architecture

The backend connects **8 Mongoose models** using `ObjectId` references and `.populate()` chains:

```mermaid
flowchart LR
    U[User] --> SP[StudentProfile]
    U --> DP[DiscussionPost]
    U --> N[Notification]
    U --> AL[AuditLog]
    C[Company] --> JD[JobDrive]
    U -->|createdBy| JD
    C -.->|optional tag| DP
    JD --> A[Application]
    SP --> A
```

| Model | Purpose |
| :--- | :--- |
| `User` | Authentication credentials, role (`Student`, `Committee`, `SuperAdmin`), name, avatar |
| `StudentProfile` | Academic marks, CGPA, active backlogs, branch, resume link, verification & placement status |
| `Company` | Recruiter name, industry, HR contact details (name, phone, email) |
| `JobDrive` | Role title, CTC, deadline, job description, eligibility criteria, linked `Company` & `createdBy` coordinator |
| `Application` | Student-to-drive mapping, application date (`appliedOn`), and selection round status |
| `DiscussionPost` | Posts, category tags, optional company tag, likes array, embedded comments |
| `Notification` | User alerts for drive updates and status changes |
| `AuditLog` | Administrative action trail with actor email, timestamp, and record reference |

---

## 📂 Project Structure

```text
├── client/
│   └── src/
│       ├── API/
│       │   └── axios.js                    # Configured Axios instance & auth headers
│       ├── context/
│       │   └── AuthContext.jsx             # Global authentication & role state
│       └── pages/
│           ├── auth/                       # Login, Register & Auth.css
│           ├── common/                     # Sidebar, NotificationBell, DiscussionForum & Settings
│           ├── student/                    # StudentDashboard, JobBoard, ProfileForm, MyApplications
│           ├── committee/                  # CompanyDirectory, CreateJobDrive, VerifyStudents, ApplicantTracking
│           └── admin/                      # AdminDashboard, ManageJobs, ManageStudents, AuditLogs
└── server/
    ├── Middleware/
    │   └── uploadMiddleware.js             # Multer config (JPG/PNG/WEBP, max 2 MB)
    ├── models/                             # 8 Mongoose schemas (User, JobDrive, DiscussionPost, etc.)
    ├── controllers/                        # Route business logic & populate chains
    ├── routes/                             # Express API routers
    └── uploads/
        └── profiles/                       # Stored profile picture assets
```
*(Folder nesting may vary slightly depending on your local branch setup.)*

---

## 🔌 API Endpoints

All routes are served relative to your Axios base URL (e.g., `http://localhost:5000/api/v1`):

| Module | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Auth** | `POST /users/register` | Register a new student account |
| **Auth** | `POST /users/login` | Authenticate user and return JWT + role |
| **Profile** | `GET /profiles/me` | Fetch logged-in student's profile |
| **Companies** | `GET /companies` | List registered recruiting companies |
| **Job Drives** | `GET /jobs` | List all job drives with company & coordinator info |
| **Job Drives** | `POST /jobs` | Create a new job drive with eligibility Policy Lock |
| **Applications** | `POST /applications/drive/:driveId` | Apply to a job drive (enforces eligibility rules) |
| **Applications** | `GET /applications/my` | Fetch logged-in student's submitted applications |
| **Discussions** | `GET /discussions` | Fetch posts (supports `companyId` & `category` query params) |
| **Discussions** | `POST /discussions` | Publish a new blog/experience post |
| **Discussions** | `POST /discussions/:id/comments` | Add a comment to a discussion post |
| **Discussions** | `PUT /discussions/:id/like` | Toggle Helpful upvote on a post |
| **Discussions** | `DELETE /discussions/:id` | Delete a post (author or SuperAdmin) |

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone [https://github.com/Gavali197/](https://github.com/Gavali197/)<your-repo-name>.git
cd <your-repo-name>
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file inside `server/` matching your backend configuration (example values):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/placement_portal
JWT_SECRET=your_jwt_secret_key
```

Start the Express server:
```bash
npm start
# or npm run dev (if using nodemon)
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd client
npm install
npm run dev
# or npm start (if using Create React App)
```

Make sure `client/src/API/axios.js` points to your running backend URL, and verify that `server/uploads/profiles` exists (created automatically or manually) so Multer profile uploads serve properly.

---

## 🔮 Future Enhancements
- Automated email and Telegram notifications for new drive postings and shortlisting updates
- Resume parsing and skill-match scoring against job descriptions
- Integrated interview slot scheduling and calendar sync
- Rich-text / image attachment support inside Discussion & Blogs posts

---

## 👤 Author

**Hemant Gavali**  
- GitHub: [@Gavali197](https://github.com/Gavali197)

---

## 📄 License

This project was developed for academic and placement automation purposes. Feel free to explore, fork, and customize it for your institution.
