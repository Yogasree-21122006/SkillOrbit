# AI Career Development System

An end-to-end web platform featuring:
1. **AI Resume Builder & ATS Review** (ATS Score breakdown, Strengths, and Area of Improvements)
2. **AI Job-Resume Matching** (Semantic compatibility scoring, keyword mismatch detection, and recommendations)
3. **AI Mock Interviews** (Conversational question loops customized to your resume/target role, response grading, and scorecards)

---

## Folder Structure

```
├── backend/
│   ├── .env               # Database & API Key credentials
│   ├── main.py            # FastAPI endpoints & AI logical workflows
│   ├── models.py          # Pydantic data schemas
│   └── requirements.txt   # Python pip dependencies
├── frontend/
│   ├── index.html         # Workspace dashboard template (pure HTML5)
│   └── app.js             # Client state, auth routing, and API hooks
├── theme.css              # Premium professional light design system
├── schema.sql             # SQL DB migrations & RLS policies
└── schema_reference.md    # API reference documentation
```

---

## Setup & Running Guide

### Step 1: Database Initialization
1. Go to your **Supabase Dashboard** -> **SQL Editor**.
2. Click **New Query** and copy-paste the contents of [`schema.sql`](./schema.sql).
3. Run the query to create all tables, indexes, triggers, storage bucket, and RLS policies.

### Step 2: Configure Environment Variables
1. Open [`backend/.env`](./backend/.env).
2. Enter your `GEMINI_API_KEY` to enable real-time Google Gemini AI capabilities (leave blank to run the internal custom NLP heuristics engine automatically).
3. Note: The Supabase credentials are pre-configured to point to your live project instance.

### Step 3: Run the FastAPI Backend Server
Open your terminal (PowerShell / Command Prompt) and run:
```powershell
# 1. Navigate to backend directory
cd backend

# 2. (Optional) Create Python Virtual Environment
python -m venv venv
.\venv\Scripts\activate   # On Windows

# 3. Install packages
pip install -r requirements.txt

# 4. Start the development server
uvicorn main:app --reload
```
The backend API will start running at: `http://127.0.0.1:8000`

### Step 4: Run the Frontend App
Open a **new** terminal (PowerShell / Command Prompt) and run:
```powershell
# 1. Navigate to frontend directory
cd frontend

# 2. Install dev dependencies (Vite)
npm install

# 3. Start the development server
npm run dev
```
The server will boot up and **automatically open** in your browser at: `http://localhost:3000`

---

## Development & Customization

- **Styling**: All colors, margins, fonts, and animation tokens are managed via CSS Custom Properties inside [`frontend/theme.css`](./frontend/theme.css). Modify these values to adjust global color codes or component borders instantly.
- **Client Logic**: Authentication, profile parameters, resume builder preview updates, and mock interview loop transitions are coded cleanly inside [`frontend/app.js`](./frontend/app.js).
- **Backend API**: Endpoints for matching algorithms, questions lists generation, and answers grading are found in [`backend/main.py`](./backend/main.py).
