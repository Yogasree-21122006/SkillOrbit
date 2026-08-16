<div align="center">

# 🚀 SkillBridge AI — Next-Gen AI Career Development Platform

<p align="center">
  <strong>An Intelligent, End-to-End Career Acceleration Ecosystem Powered by Google Gemini AI, Supabase & FastAPI</strong>
</p>

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-Flash%20AI-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)

<p align="center">
  <a href="#-key-features">Key Features</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-environment-variables">Configuration</a> •
  <a href="#-api-documentation">API Reference</a> •
  <a href="#-folder-structure">Folder Structure</a>
</p>

---

</div>

## 🌟 Overview

**SkillBridge AI** is a comprehensive, AI-driven career acceleration workspace designed to bridge the gap between job seekers and their dream tech roles. Built with a modern, high-performance stack (**React + TypeScript + Tailwind** on the frontend, **FastAPI + Google Gemini AI** on the backend, and **Supabase PostgreSQL** for persistence), it streamlines every phase of career preparation:

- **AI Resume Builder & Instant ATS Scanner** with deep recruiter feedback.
- **Smart Semantic Job-Resume Matcher** that uncovers critical skill gaps.
- **Live Real-World Job Search Engine** powered by the JSearch API.
- **Adaptive AI Mock Interview Studio** with company-specific modes (Google, Amazon, Meta, Stripe) and STAR methodology grading.
- **Automated Motivational Onboarding** with quote engines and welcome emails.

---

## ✨ Key Features

### 📄 1. AI Resume Builder & Smart ATS Scoring
- **Automated PDF Parsing**: Upload existing PDF resumes (`pypdf` + Gemini extractor) to auto-populate profiles instantly.
- **Real-Time ATS Evaluator**: Calculates benchmarked ATS compatibility scores (0–100) with detailed breakdowns across strengths, missing keywords, and recruiter critique.
- **Template Gallery & Live Customizer**: Choose between modern professional templates and export formatted resumes.

### 🎯 2. Semantic Job-Resume Matcher
- **Deep Compatibility Scoring**: Semantic NLP algorithms analyze candidate resumes against target job descriptions.
- **Skill Gap Identification**: Highlights missing technical tools, domain competencies, and required certifications.
- **Actionable AI Recommendations**: Tailored advice on bullet-point phrasing and profile alignment to beat enterprise hiring filters.

### 💼 3. Real-Time Live Job Discovery
- **JSearch Integration**: Search live global job postings across major job boards and employer portals in real time.
- **Advanced Filtering**: Filter by role, required tech stack, location, remote/hybrid preference, and employment type.
- **Direct Application Links**: View verified salary estimates, employer logos, and direct one-click application links.

### 🎙️ 4. Adaptive AI Mock Interview Studio
- **Company-Specific Targeting**: Simulates interview rounds tuned to specific tech giants (Google algorithms, Amazon Leadership Principles, Meta architecture, Stripe product depth).
- **Multi-Category Question Mix**: Balanced dynamic sets covering **Technical, HR, and Behavioral** questions.
- **Real-Time STAR Method Grading**: Grades user answers with deep evaluations:
  - 🎯 *What You Covered*
  - ⚠️ *Areas for Improvement*
  - 💡 *Recommended STAR Framework Solution*
- **Comprehensive Scorecards**: Overall session scores, question-by-question breakdowns, and actionable interview tips.

### 📊 5. Career Analytics & Interactive Dashboard
- **Unified Progress Hub**: Track ATS score trajectories, interview history, skill radar, and active job applications in one view.
- **Motivational Onboarding**: Background SMTP email pipeline delivering inspiring welcome emails and quote triggers upon signup.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client ["Client Layer (Frontend)"]
        UI["React 18 + Vite + TypeScript"]
        Tailwind["Tailwind CSS + Lucide Icons"]
        Router["React Router v6"]
    end

    subgraph Server ["API & Application Layer (Backend)"]
        FastAPI["FastAPI Python Server"]
        Parser["PDF Resume Parser (pypdf)"]
        AuthMid["Supabase JWT Auth Middleware"]
        EmailWorker["SMTP Threaded Email Worker"]
    end

    subgraph AI ["AI & External Services Layer"]
        Gemini["Google Gemini AI (3.7 / Flash)"]
        JSearch["JSearch Job Data API"]
        GmailSMTP["Google SMTP Service"]
    end

    subgraph Data ["Persistence Layer"]
        SupaDB[("Supabase PostgreSQL DB")]
        SupaAuth["Supabase Authentication"]
        RLS["Row Level Security Policies"]
    end

    UI -->|REST API Calls| FastAPI
    UI -->|Auth & Session| SupaAuth
    FastAPI -->|Extracts Text| Parser
    FastAPI -->|Prompt Engineering| Gemini
    FastAPI -->|Live Job Feed| JSearch
    FastAPI -->|Background Thread| EmailWorker
    EmailWorker -->|Send Mail| GmailSMTP
    FastAPI -->|Authenticated CRUD| SupaDB
    SupaDB --- RLS
```

---

## 💻 Tech Stack

| Domain | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, Axios |
| **Backend** | FastAPI, Python 3.10+, Pydantic v2, Uvicorn, httpx, pypdf |
| **Database & Auth** | Supabase (PostgreSQL), Row Level Security (RLS), Supabase Auth |
| **AI / LLM** | Google Gemini API (`gemini-flash-latest`, `gemini-3.7-flash`), Custom NLP Heuristics Fallbacks |
| **External APIs** | JSearch API (Live Job Postings), Google SMTP (Welcome Email Pipeline) |

---

## ⚡ Quick Start

### 📋 Prerequisites
- **Node.js**: v18.0 or higher ([Download](https://nodejs.org/))
- **Python**: v3.10 or higher ([Download](https://python.org/))
- **Supabase Account**: Free project at [supabase.com](https://supabase.com)
- **Google Gemini API Key**: Free key from [Google AI Studio](https://aistudio.google.com/)

---

### 1️⃣ Database Setup (Supabase)
1. Log in to your **Supabase Dashboard** and open your project.
2. Navigate to **SQL Editor** -> Click **New Query**.
3. Copy and run the entire SQL migration script from [`schema.sql`](./schema.sql).
   *(This initializes tables: `profiles`, `resumes`, `job_descriptions`, `job_matches`, `interview_sessions`, `interview_questions`, `interview_responses`, and sets up Row Level Security).*

---

### 2️⃣ Backend Setup
```bash
# 1. Navigate to the backend directory
cd backend

# 2. Create and activate a Python virtual environment
python -m venv venv

# On Windows (PowerShell):
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# 3. Install required Python packages
pip install -r requirements.txt

# 4. Configure environment variables in backend/.env (see table below)

# 5. Start the FastAPI server with live reload
uvicorn main:app --reload --port 8000
```
> 🚀 **Backend Live at**: `http://127.0.0.1:8000`  
> 📖 **Interactive Swagger Docs**: `http://127.0.0.1:8000/docs`

---

### 3️⃣ Frontend Setup
```bash
# 1. Open a new terminal and navigate to frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Configure environment variables in frontend/.env

# 4. Launch Vite development server
npm run dev
```
> 🌐 **Frontend Live at**: `http://localhost:3000` (or `http://localhost:5173`)

---

## ⚙️ Environment Variables

### Backend Configuration (`backend/.env`)
```env
SUPABASE_URL="https://your-supabase-project-id.supabase.co"
SUPABASE_KEY="your-supabase-anon-key"
GEMINI_API_KEY="your-google-gemini-api-key"
JSEARCH_API_KEY="your-jsearch-api-key"
SMTP_EMAIL="your-email@gmail.com"
SMTP_APP_PASSWORD="your-google-app-password"
```

### Frontend Configuration (`frontend/.env`)
```env
VITE_SUPABASE_URL="https://your-supabase-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
VITE_API_BASE_URL="http://127.0.0.1:8000"
```

---

## 📡 API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Healthcheck and Gemini AI connectivity status |
| `POST` | `/api/send-welcome-email` | Dispatches motivational welcome email asynchronously via SMTP |
| `POST` | `/api/resume/upload` | Parses uploaded PDF/text resume and syncs profile & ATS score |
| `POST` | `/api/resume/analyze` | Evaluates ATS score, feedback, strengths, and suggested skills |
| `POST` | `/api/jobs/search` | Fetches live job opportunities with real-time filters (JSearch) |
| `POST` | `/api/job-description/generate` | Generates realistic job descriptions & required skills via AI |
| `POST` | `/api/match` | Compares resume against job spec and returns match % and skill gaps |
| `POST` | `/api/interview/start` | Initiates tailored mock interview session with dynamic questions |
| `POST` | `/api/interview/answer` | Evaluates candidate answer with STAR methodology feedback |

---

## 📁 Folder Structure

```
skillbridge-ai/
├── backend/
│   ├── .env                    # Backend secrets & API keys
│   ├── main.py                 # FastAPI application, AI endpoints & SMTP logic
│   ├── models.py               # Pydantic schemas and validation models
│   └── requirements.txt        # Python dependency manifest
├── frontend/
│   ├── public/                 # Static assets & icons
│   ├── src/
│   │   ├── components/         # Reusable UI components (Navbar, Cards, Modals)
│   │   ├── context/            # Global Auth & State context providers
│   │   ├── lib/                # Supabase client & Axios API configuration
│   │   ├── pages/              # Primary route views
│   │   │   ├── Dashboard.tsx          # Career metrics & overview
│   │   │   ├── InterviewNew.tsx       # Mock interview configurator
│   │   │   ├── InterviewSession.tsx   # Interactive AI interview room
│   │   │   ├── InterviewSummary.tsx   # Detailed performance scorecard
│   │   │   ├── JobMatch.tsx           # Job-resume semantic matcher
│   │   │   ├── JobSearch.tsx          # Real-time live job discovery
│   │   │   ├── LandingPage.tsx        # High-converting modern landing page
│   │   │   ├── LoginPage.tsx          # Supabase authentication login
│   │   │   ├── SignupPage.tsx         # User registration with email trigger
│   │   │   ├── Profile.tsx            # Candidate profile & skills matrix
│   │   │   ├── ResumeList.tsx         # Stored resume management
│   │   │   ├── ResumeNew.tsx          # AI Resume Builder & PDF parser
│   │   │   └── TemplateGallery.tsx    # Resume styling & template picker
│   │   ├── App.tsx             # Route configuration & protected route wrappers
│   │   └── main.tsx            # React application entry point
│   ├── index.html              # HTML5 entry template
│   ├── package.json            # Frontend package dependencies & scripts
│   ├── tailwind.config.js      # Tailwind styling configuration
│   └── vite.config.ts          # Vite bundler build settings
├── schema.sql                  # Complete Supabase PostgreSQL schema & RLS policies
├── schema_reference.md         # Schema & DB documentation
└── README.md                   # Project documentation
```

---

## 🛡️ Security & Reliability

- **Row Level Security (RLS)**: Enforced across all Supabase PostgreSQL tables ensuring users can only read and mutate their own data.
- **Fail-Safe AI Architecture**: Automatic multi-model fallback (`gemini-flash-latest` → `gemini-3.7-flash` → `gemini-pro-latest`) and intelligent rule-based heuristic algorithms when API quotas or network constraints occur.
- **Threaded Async Processing**: Long-running network tasks like email dispatches execute in background worker threads without blocking API response times.

---

<div align="center">

Built with ❤️ for ambitious engineers and developers worldwide.

⭐ **If you find this project helpful, don't forget to star the repository!** ⭐

</div>
