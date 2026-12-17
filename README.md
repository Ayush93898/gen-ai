# PrepWise

**An AI-powered interview preparation platform that helps candidates understand role alignment, prepare strategically, and practice with confidence.**

[![Live App](https://img.shields.io/badge/Live_Demo-Render-875BFF?style=flat-square)](https://gen-ai-frontend-pshw.onrender.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Groq](https://img.shields.io/badge/AI-Groq_SDK-F55036?style=flat-square)](https://groq.com/)

[Overview](#product-overview) · [Showcase](#product-showcase) · [Key Features](#key-features) · [Architecture](#system-architecture) · [API Reference](#api-documentation) · [Local Setup](#local-installation-and-setup) · [Deployment](#deployment)

---

## Product Overview

Preparing for technical and behavioral interviews is often fragmented across generic question banks, uncalibrated self-assessments, and disconnected resume edits. **PrepWise** consolidates role analysis, interview strategy, interactive practice, and ATS-oriented resume generation into a single full-stack workspace.

Candidates provide a target **job description** alongside either an uploaded **PDF/DOCX resume** or a **self-description**. PrepWise parses the candidate's context, evaluates profile-to-role alignment via structured LLM outputs (validated with Zod), persists the strategy report in MongoDB, and turns it into an interactive preparation workspace featuring:

- Role alignment score (`0–100`) and prioritized skill gaps (`low`, `medium`, `high`).
- Role-specific **technical** and **behavioral** questions with interviewer intention and suggested answer approaches.
- A day-by-day preparation roadmap.
- **STAR Answer Coaching** for behavioral questions and a **Mock Interview** session with AI scoring (`0–10`).
- **ATS Resume PDF** generation rendered from structured, HTML-escaped resume JSON.

---

## Product Showcase

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/login-desktop.png" alt="PrepWise split-screen authentication showcase on desktop" />
      <p align="center"><em>Authentication Split Showcase with Three.js Orbital Core</em></p>
    </td>
    <td width="50%">
      <img src="docs/assets/dashboard-desktop.png" alt="PrepWise Studio workspace and telemetry dashboard on desktop" />
      <p align="center"><em>PrepWise Studio Hero &amp; Workspace Telemetry</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/assets/guide-desktop.png" alt="PrepWise preparation guide page on desktop" />
      <p align="center"><em>Editorial Preparation Guide &amp; Docs Navigation</em></p>
    </td>
    <td width="50%" align="center">
      <img src="docs/assets/dashboard-mobile.png" width="260" alt="PrepWise Studio responsive mobile layout" />
      <p align="center"><em>Responsive Mobile Workspace (390×844)</em></p>
    </td>
  </tr>
</table>

---

## Key Features

### Authentication & Session Management
- **Registration & Login (`/register`, `/login`):** Validates username (`3–30` chars), email format, and password length (`>= 8` chars), hashes passwords with `bcryptjs`, and issues signed 1-day JWTs stored in `HttpOnly` cookies.
- **Session Restoration (`GET /api/auth/get-me`):** `AuthProvider` deduplicates in-flight session restoration requests on startup, handles `401` redirects to `/login`, and preserves error recovery UI on temporary network or cold-start timeouts.
- **Logout & Token Blacklisting (`POST /api/auth/logout`):** Clears the `token` cookie and records the active JWT in MongoDB (`blacklistTokens`) so logged-out tokens are rejected by `authUserMiddleware`.

### Interview Preparation Workflow
- **Resume Parsing & Context Submission (`POST /api/interview`):** Accepts a job description (`<= 5,000` chars) and either a PDF/DOCX upload (`<= 3 MB`, memory-buffered via Multer and parsed via `pdf-parse` or `mammoth`) or a self-description (`<= 10,000` chars).
- **AI Strategy Generation:** Calls Groq (`openai/gpt-oss-120b`) with strict JSON schema validation (`zod`) to generate `matchScore`, `technicalQuestions`, `behavioralQuestions`, `skillGaps`, and a multi-day `preparationPlan`.

### Answer Evaluation & Practice
- **STAR Answer Coach (`POST /api/interview/report/:interviewId/answer-feedback` with `mode: "star"`):** Evaluates behavioral question responses against Situation, Task, Action, and Result criteria without fabricating unstated candidate experiences.
- **Mock Interview Mode (`mode: "mock"`):** Timed or untimed practice sessions (`3`, `5`, `8`, or max available questions across technical, behavioral, or mixed sets) returning per-answer scores (`0–10`), strengths, weaknesses, suggestions, and an improved sample answer.

### Resume Intelligence & Saved Plans
- **ATS Resume PDF Generation (`POST /api/interview/resume/pdf/:interviewReportId`):** Generates and caches a structured `atsResume` object in MongoDB (if not yet generated for the report) via Groq + Zod, renders sanitized A4 HTML, and exports a downloadable PDF via Puppeteer / `@sparticuz/chromium`.
- **Saved Reports & Management:** Lists saved user reports (`GET /api/interview/`), loads individual strategy reports (`GET /api/interview/report/:interviewId`), supports print-friendly prep packs (`PrepPack.jsx`), and allows deleting saved plans (`DELETE /api/interview/report/:interviewId`).

---

## How PrepWise Works

1. **Client Initialization:** `App.jsx` wraps `RouterProvider` in `AuthProvider` and `InterviewProvider`. On protected routes (`/` and `/interview/:interviewId`), `Protected.jsx` waits for `AuthProvider` to restore the session via `GET /api/auth/get-me` with `withCredentials: true`.
2. **Input & File Processing:** On the Home workspace (`Home.jsx`), the candidate enters a target job description and attaches a PDF/DOCX resume or writes a self-description. `interview.api.js` posts `multipart/form-data` to `POST /api/interview/`.
3. **Middleware & Extraction:** `authUserMiddleware` verifies the `HttpOnly` JWT cookie and checks the MongoDB blacklist; `file.middleware.js` validates file extension/MIME type (`<= 3 MB` in memory); `interview.controller.js` extracts text (`pdf-parse` or `mammoth`).
4. **AI Synthesis & Persistence:** `ai.service.js` sends the sanitized inputs to Groq (`openai/gpt-oss-120b`), validates the JSON response against a Zod schema, and saves the `interviewReport` document in MongoDB scoped to `req.user.id`.
5. **Interactive Workspace & Export:** `interview.jsx` renders the persisted report (`matchScore`, `skillGaps`, `technicalQuestions`, `behavioralQuestions`, `preparationPlan`), enabling inline STAR coaching, Mock Interview evaluation, printable Prep Pack, and on-demand ATS Resume PDF download.

---

## System Architecture

Verified architecture source: [`docs/architecture.mmd`](docs/architecture.mmd) · [Static PNG](docs/assets/architecture.png)

```mermaid
flowchart TD

subgraph group_client["Web Client"]
  node_webapp["Client shell<br/>App.jsx"]
  node_routing["Page routing<br/>app.routes.jsx"]
  node_protected["Route guard<br/>Protected.jsx"]
  node_login["Auth pages<br/>Login & Register"]
  node_info["Editorial docs<br/>InfoPage.jsx"]
end

subgraph group_identity["Identity and Access"]
  node_authstate["Auth state<br/>auth.context.jsx"]
  node_authhook["Auth actions<br/>useAuth.js"]
  node_authapi["Auth API<br/>auth.api.js"]
  node_authcontroller["Auth controller<br/>auth.controller.js"]
  node_authmiddleware["Session middleware<br/>auth.middleware.js"]
  node_users[("User records<br/>user.model.js")]
  node_blacklist[("Token blacklist<br/>blacklist.model.js")]
end

subgraph group_prep["Interview Preparation"]
  node_home["Workspace dashboard<br/>Home.jsx"]
  node_interviewpage["Report workspace<br/>interview.jsx"]
  node_interviewstate["Interview state<br/>interview.context.jsx"]
  node_interviewhook["Interview actions<br/>useInterview.js"]
  node_interviewapi["Interview API<br/>interview.api.js"]
  node_coach["Answer coaching<br/>AnswerCoach.jsx"]
  node_mock["Mock practice<br/>MockInterview.jsx"]
  node_prepcontent["Printable prep pack<br/>PrepPack.jsx"]
  node_interviewcontroller["Report controller<br/>interview.controller.js"]
  node_aigeneration["Report generation<br/>ai.service.js"]
  node_feedback["Answer evaluation<br/>answerFeedback.service.js"]
  node_ats["ATS resume content<br/>atsResume.service.js"]
  node_pdf["Resume PDF rendering<br/>resumePdf.service.js"]
end

subgraph group_runtime["Backend Runtime and Data"]
  node_authroutes["Auth routes<br/>auth.routes.js"]
  node_interviewroutes["Interview routes<br/>interview.routes.js"]
  node_reportstore[("Interview reports<br/>interviewReport.model.js")]
  node_upload["Resume upload<br/>file.middleware.js"]
  node_backendapp["Express application<br/>app.js"]
  node_server["Server entry<br/>server.js"]
  node_dbconfig["Database connection<br/>database.js"]
end

node_candidate(("Candidate"))
node_groq(("Groq LLM API"))
node_database[("MongoDB")]

node_candidate -->|"opens"| node_webapp
node_webapp -->|"renders"| node_routing
node_webapp -->|"provides auth"| node_authstate
node_webapp -->|"provides interview state"| node_interviewstate
node_routing -->|"routes to"| node_login
node_routing -->|"routes to"| node_info
node_routing -->|"guards"| node_protected
node_protected -->|"allows"| node_home
node_protected -->|"allows"| node_interviewpage
node_home -->|"uses"| node_interviewhook
node_interviewpage -->|"uses"| node_interviewhook
node_interviewpage -->|"renders"| node_coach
node_interviewpage -->|"renders"| node_mock
node_interviewpage -->|"renders"| node_prepcontent
node_authhook -->|"reads state"| node_authstate
node_authhook -->|"calls"| node_authapi
node_authstate -->|"restores session"| node_authapi
node_authapi -->|"auth requests"| node_backendapp
node_interviewhook -->|"updates state"| node_interviewstate
node_interviewhook -->|"calls"| node_interviewapi
node_interviewapi -->|"interview requests"| node_backendapp
node_backendapp -->|"mounts"| node_authroutes
node_backendapp -->|"mounts"| node_interviewroutes
node_authroutes -->|"checks session"| node_authmiddleware
node_authroutes -->|"dispatches"| node_authcontroller
node_authcontroller -->|"reads and writes"| node_users
node_authcontroller -->|"blacklists JWT"| node_blacklist
node_authmiddleware -->|"checks blacklist"| node_blacklist
node_interviewroutes -->|"checks session"| node_authmiddleware
node_interviewroutes -->|"parses PDF and DOCX"| node_upload
node_interviewroutes -->|"dispatches"| node_interviewcontroller
node_interviewcontroller -->|"generates plan"| node_aigeneration
node_interviewcontroller -->|"evaluates answer"| node_feedback
node_interviewcontroller -->|"generates ATS JSON"| node_ats
node_interviewcontroller -->|"renders PDF"| node_pdf
node_interviewcontroller -->|"manages reports"| node_reportstore
node_aigeneration -->|"calls"| node_groq
node_feedback -->|"calls"| node_groq
node_ats -->|"calls"| node_groq
node_server -->|"starts"| node_backendapp
node_server -->|"connects"| node_dbconfig
node_dbconfig -.->|"connects"| node_database
node_users -.-> node_database
node_blacklist -.-> node_database
node_reportstore -.-> node_database

classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81

class node_webapp,node_routing,node_protected,node_login,node_info toneBlue
class node_authstate,node_authhook,node_authapi,node_authcontroller,node_authmiddleware,node_users,node_blacklist,node_database toneAmber
class node_home,node_interviewpage,node_interviewstate,node_interviewhook,node_interviewapi,node_coach,node_mock,node_prepcontent,node_interviewcontroller,node_aigeneration,node_feedback,node_ats,node_pdf toneMint
class node_authroutes,node_interviewroutes,node_reportstore,node_upload,node_backendapp,node_server,node_dbconfig toneRose
class node_candidate,node_groq toneIndigo
```

### Key Architectural Corrections & Notes
- **Frontend vs. Backend Route Protection:** `app.routes.jsx` delegates client-side route guarding to [`Protected.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/auth/components/Protected.jsx), which reads `AuthContext` populated by `GET /api/auth/get-me`, whereas Express route protection is enforced by [`auth.middleware.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/middlewares/auth.middleware.js).
- **Additional Client Pages:** `app.routes.jsx` also serves editorial routes (`/about`, `/how-it-works`, `/guide`, `/faq`, `/privacy`, `/terms`, `/contact`) through [`InfoPage.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/info/pages/InfoPage.jsx).

### Source File Reference

| Layer | Module | Source File |
|---|---|---|
| Web Client | Application shell & routes | [`App.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/App.jsx), [`app.routes.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/app.routes.jsx) |
| Web Client | Auth pages & route guard | [`Login.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/auth/pages/login/Login.jsx), [`Register.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/auth/pages/register/Register.jsx), [`Protected.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/auth/components/Protected.jsx) |
| Identity | Client auth state & API | [`auth.context.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/auth/auth.context.jsx), [`useAuth.js`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/auth/hooks/useAuth.js), [`auth.api.js`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/auth/services/auth.api.js) |
| Identity | Backend auth routes, controller, middleware | [`auth.routes.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/routes/auth.routes.js), [`auth.controller.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/controllers/auth.controller.js), [`auth.middleware.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/middlewares/auth.middleware.js) |
| Identity | User & blacklist models | [`user.model.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/models/user.model.js), [`blacklist.model.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/models/blacklist.model.js) |
| Interview Prep | Dashboard, report workspace & components | [`Home.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/pages/Home.jsx), [`interview.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/pages/interview.jsx), [`DashboardOverview.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/components/DashboardOverview.jsx), [`AnswerCoach.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/components/AnswerCoach.jsx), [`MockInterview.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/components/MockInterview.jsx), [`PrepPack.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/components/PrepPack.jsx) |
| Interview Prep | Client interview state & API | [`interview.context.jsx`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/interview.context.jsx), [`useInterview.js`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/hooks/useInterview.js), [`interview.api.js`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/src/features/interview/services/interview.api.js) |
| Backend Services | AI, feedback, ATS & PDF services | [`ai.service.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/services/ai.service.js), [`answerFeedback.service.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/services/answerFeedback.service.js), [`atsResume.service.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/services/atsResume.service.js), [`resumePdf.service.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/services/resumePdf.service.js) |
| Backend Runtime | Server, Express app, upload & DB | [`server.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/server.js), [`app.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/app.js), [`file.middleware.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/middlewares/file.middleware.js), [`database.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/config/database.js), [`interviewReport.model.js`](https://github.com/ayush93898/gen-ai/blob/main/Backend/src/models/interviewReport.model.js) |

---

## Technology Stack

| Category | Technology | Role in PrepWise |
|---|---|---|
| Frontend Framework | React 19 + Vite 8 | Component UI rendering and fast dev/production bundling |
| Routing | React Router (`react-router` / `react-router-dom`) | Client-side routing via `createBrowserRouter` |
| State Management | React Context (`AuthContext`, `InterviewContext`) + custom hooks | Global auth session state, saved plans, and active report state |
| Styling | Sass (`.scss`) + CSS custom properties | Modular page/component styles and responsive breakpoints |
| 3D & Motion | Three.js (`three`) + GSAP (`gsap`, `ScrollTrigger`) | Lazy-loaded 3D orbital hero visual and scroll/entrance reveals |
| HTTP Client | Axios | Credentialed (`withCredentials: true`) API communication |
| Backend Runtime & API | Node.js (22.17+ / 24.x / 26+) + Express 5 | REST API routing, middleware, and error handling |
| Database & ODM | MongoDB + Mongoose 9 | Persistence for users, blacklisted JWTs, and interview reports |
| Auth & Security | `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `cors` | Password hashing, `HttpOnly` JWT cookies, blacklist check, CORS |
| AI & Schema Validation | `groq-sdk` + `zod` | Structured JSON generation (`openai/gpt-oss-120b`) and strict validation |
| File Upload & Parsing | `multer`, `pdf-parse`, `mammoth` | In-memory `<= 3 MB` PDF/DOCX uploads and text extraction |
| PDF Generation | `puppeteer` + `@sparticuz/chromium` | Headless Chromium rendering of sanitized A4 ATS resume PDFs |
| Testing & Load Testing | `node --test` + `k6` | Backend unit/controller tests and progressive read/login load scripts |

---

## Project Structure

```text
gen-ai/
├── Backend/
│   ├── server.js                      # Validates JWT_SECRET, connects MongoDB, starts HTTP server
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── app.js                     # Express config, CORS allowlist, cookie-parser, route mounting
│   │   ├── config/
│   │   │   └── database.js            # Mongoose connection helper (MONGODB_URI)
│   │   ├── controllers/
│   │   │   ├── auth.controller.js     # Register, login, logout (blacklist), and get-me handlers
│   │   │   └── interview.controller.js# Report CRUD, PDF/DOCX parsing, AI coaching, ATS PDF export
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js     # JWT verification + MongoDB blacklist validation
│   │   │   └── file.middleware.js     # Multer memory storage (<= 3 MB, PDF/DOCX MIME & ext check)
│   │   ├── models/
│   │   │   ├── user.model.js          # User schema (username, email, hashed password)
│   │   │   ├── blacklist.model.js     # Indexed blacklisted JWT tokens
│   │   │   └── interviewReport.model.js # Interview strategy, questions, gaps, roadmap & atsResume
│   │   ├── routes/
│   │   │   ├── auth.routes.js         # /api/auth/*
│   │   │   └── interview.routes.js    # /api/interview/*
│   │   └── services/
│   │       ├── ai.service.js          # Role alignment & interview plan generation (Groq + Zod)
│   │       ├── answerFeedback.service.js # STAR coaching & mock answer evaluation (Groq + Zod)
│   │       ├── atsResume.service.js   # Structured ATS resume content synthesis (Groq + Zod)
│   │       └── resumePdf.service.js   # Escaped HTML template + Puppeteer PDF rendering
│   └── test/                          # Node built-in test suite (node --test)
├── Frontend/
│   ├── index.html                     # Loads Google Fonts (Syne, Sora, Plus Jakarta Sans, Instrument Serif)
│   ├── package.json
│   ├── .env.example
│   ├── .env.production
│   ├── public/
│   │   └── _redirects                 # Static SPA fallback rule
│   └── src/
│       ├── App.jsx                    # Root AuthProvider + InterviewProvider + RouterProvider
│       ├── app.routes.jsx             # Client routes (public, protected, and editorial docs)
│       ├── style.scss                 # Global design tokens and base layout rules
│       ├── components/                # Brand, SiteFooter, NeuralField (Three.js)
│       ├── utils/motion.js            # GSAP + ScrollTrigger page reveal hook
│       └── features/
│           ├── auth/                  # AuthContext, useAuth, auth.api, Protected, Login, Register
│           ├── interview/             # Home, Interview, DashboardOverview, AnswerCoach, MockInterview, PrepPack
│           └── info/pages/InfoPage.jsx# Editorial pages (about, how-it-works, guide, faq, privacy, terms, contact)
├── docs/
│   ├── architecture.mmd               # Verified Mermaid architecture source
│   └── assets/                        # Product screenshots used in README
├── performance-tests/                 # k6 load test scripts and fixture seeding tool
└── performance-reports/               # Recorded baseline and optimized performance notes
```

---

## Authentication and Security

- **Password Hashing:** Passwords require at least 8 characters and are hashed using `bcryptjs` (`10` salt rounds) before storage in MongoDB.
- **JWT in `HttpOnly` Cookies:** Registration and login issue a 1-day JWT (`{ id, username }`) signed with `process.env.JWT_SECRET` and set as `cookie("token", ...)`:
  - `httpOnly: true` (inaccessible to `document.cookie`)
  - `secure: isProduction` (`true` when `NODE_ENV === "production"` or `FRONTEND_URL` uses `https://`)
  - `sameSite: isProduction ? "none" : "lax"` (required for cross-origin Render frontend/backend deployments)
- **Token Blacklisting:** `POST /api/auth/logout` clears the cookie and persists the token to `blacklistTokens`. Every protected request passes through `authUserMiddleware`, which verifies both JWT signature/expiry and absence from the blacklist.
- **CORS Allowlist:** `src/app.js` permits configured localhost dev origins in non-production and restricts cross-origin requests with credentials to `process.env.FRONTEND_URL` in production.
- **Upload Constraints & HTML Escaping:** Multer buffers uploads in memory with a `3 MB` size limit, checks `.pdf`/`.docx` extensions and MIME types, verifies the `%PDF-` magic header for PDFs, and `resumePdf.service.js` escapes all dynamic values (`escapeHtml`) before Puppeteer renders HTML to PDF.

---

## API Documentation

Base mount paths in `Backend/src/app.js`: `/api/auth` and `/api/interview`.

### Health Check
| Method | Route | Description | Auth |
|---|---|---|---|
| `GET` | `/` | Backend liveness check (`{ status: "ok", message: "Backend is running" }`) | Public |

### Authentication APIs (`/api/auth`)
| Method | Route | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new account and set `HttpOnly` JWT cookie | Public |
| `POST` | `/api/auth/login` | Authenticate with email/password and set `HttpOnly` JWT cookie | Public |
| `POST` | `/api/auth/logout` | Clear cookie and add active JWT to MongoDB blacklist | Public |
| `GET` | `/api/auth/get-me` | Return authenticated user (`id`, `username`, `email`) | Cookie JWT |

### Interview, Reports & Resume APIs (`/api/interview`)
| Method | Route | Description | Auth |
|---|---|---|---|
| `POST` | `/api/interview/` | Parse optional resume (`pdf`/`docx` <= 3 MB) + job/self description and generate AI report | Cookie JWT |
| `GET` | `/api/interview/` | List all interview reports belonging to the authenticated user (newest first) | Cookie JWT |
| `GET` | `/api/interview/report/:interviewId` | Fetch a single interview report owned by the user | Cookie JWT |
| `DELETE` | `/api/interview/report/:interviewId` | Delete a saved interview report owned by the user | Cookie JWT |
| `POST` | `/api/interview/report/:interviewId/answer-feedback` | Evaluate a user answer in `"star"` (behavioral) or `"mock"` mode | Cookie JWT |
| `POST` | `/api/interview/resume/pdf/:interviewReportId` | Generate (if uncached) ATS resume JSON and return an A4 PDF download | Cookie JWT |

---

## Local Installation and Setup

### Prerequisites
- **Node.js** `^22.17.0 || ^24.0.0 || >=26.0.0` (per `Backend/package.json`) and **npm**
- **MongoDB** connection URI (local or MongoDB Atlas)
- **Groq API Key** (`GROQ_API_KEY`) for AI report generation, coaching, and ATS resume synthesis

### 1. Clone the repository

```bash
git clone https://github.com/ayush93898/gen-ai.git
cd gen-ai
```

### 2. Backend setup

```bash
cd Backend
npm install
```

Create `Backend/.env` (using `Backend/.env.example` as reference):

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | Optional | HTTP port (defaults to `5500` in `server.js`; `3000` in `.env.example`) |
| `MONGODB_URI` | Required | MongoDB connection string used by Mongoose |
| `JWT_SECRET` | Required | Secret key for signing and verifying JWT session tokens |
| `GROQ_API_KEY` | Required (for AI) | API key passed to `groq-sdk` across AI services |
| `FRONTEND_URL` | Optional (Prod: Required) | Allowed CORS origin and HTTPS cookie detection trigger |
| `NODE_ENV` | Optional | Set `"production"` to enforce `Secure` + `SameSite=None` cookies |

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

```bash
cd ../Frontend
npm install
```

Create `Frontend/.env` (using `Frontend/.env.example` as reference):

| Variable | Required | Purpose |
|---|---|---|
| `VITE_API_URL` | Optional (Dev) / Required (Prod) | Backend base URL; falls back to `http://localhost:3000` in Vite dev mode |

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173/` in your browser.

---

## AI and Internal Service Workflow

All LLM calls use `groq-sdk` (`model: "openai/gpt-oss-120b"`, `response_format: { type: "json_object" }`, `timeout: 60000`) and enforce output structure with `zod`:

- **`ai.service.js` (`generateInterviewReport`):** Takes extracted `resume` text, `selfDescription`, and `jobDescription`, returning a Zod-validated strategy (`matchScore`, `technicalQuestions`, `behavioralQuestions`, `skillGaps`, `preparationPlan`).
- **`answerFeedback.service.js` (`evaluateStarAnswer`, `evaluateMockAnswer`):** Validates user answers (up to `6,000` chars) against the report's stored question and intention. STAR mode checks Situation/Task/Action/Result evidence on behavioral questions; Mock mode scores (`0–10`) and returns strengths, weaknesses, suggestions, and an improved sample answer.
- **`atsResume.service.js` (`generateAtsResume`) & `resumePdf.service.js` (`generateResumePdf`):** Synthesizes structured resume JSON strictly from candidate-supplied context, caches `report.atsResume` in MongoDB, escapes all fields into an A4 HTML template, and renders a PDF buffer using Puppeteer (`@sparticuz/chromium` in production/serverless environments).

---

## Testing and Performance

### Backend Unit Tests
Run from `Backend/`:

```bash
npm test
```

Test files in `Backend/test/` (using Node's built-in `node --test` runner):
- `answerFeedback.controller.test.js`
- `answerFeedback.test.js`
- `atsResume.test.js`
- `resumePdf.test.js` (launches headless Chromium via Puppeteer; may fail in restricted sandboxes without browser launch permissions)

### Frontend Linting & Build
Run from `Frontend/`:

```bash
npm run lint
npm run build
```

### Load Testing (`k6`)
Progressive non-AI load test scripts and a synthetic database seeding utility are available under `performance-tests/` (see [`performance-tests/README.md`](performance-tests/README.md)), targeting health, login, session, and report-read endpoints against an isolated test database.

---

## Deployment

PrepWise is configured for split deployment on **Render**:

- **Frontend (Render Static Site):**
  - Build command: `npm install && npm run build` (from `Frontend/`)
  - Publish directory: `dist`
  - Production API target configured via `VITE_API_URL` (e.g., [`Frontend/.env.production`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/.env.production))
  - **SPA Routing Rewrite:** Configure a Render **Rewrite** rule (`Source: /*` → `Destination: /index.html` → `Action: Rewrite`) so refreshing `/login`, `/register`, `/interview/:id`, or docs routes serves the React entry point instead of `Not Found`. ([`Frontend/public/_redirects`](https://github.com/ayush93898/gen-ai/blob/main/Frontend/public/_redirects) is also included for compatible static hosts.)
- **Backend (Render Web Service):**
  - Start command: `npm start` (`node server.js` from `Backend/`)
  - Requires `MONGODB_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `FRONTEND_URL` (`https://...`), and `NODE_ENV=production`.
  - **Free-Tier Cold Start Behavior:** On Render's free tier, the backend sleeps after inactivity; initial session restoration (`GET /api/auth/get-me`) can take 30–50 seconds while the container wakes. `Protected.jsx` surfaces a cold-start message after 3.5 seconds and resumes automatically once the backend responds.

---

## License

ISC
