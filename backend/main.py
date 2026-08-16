import os
import json
import random
import smtplib
import threading
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Dict, Any, Optional
from datetime import datetime
from uuid import UUID
from io import BytesIO
import pypdf

from fastapi import FastAPI, Depends, HTTPException, Header, Request, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
from dotenv import load_dotenv
from supabase import create_client, Client
from supabase.lib.client_options import ClientOptions

from models import (
    ATSAnalyzeRequest,
    JobMatchRequest,
    StartInterviewRequest,
    SubmitAnswerRequest,
    RealJobSearchRequest,
    ResumeStatus,
    InterviewStatus,
    QuestionType
)

# Load configuration
load_dotenv()

app = FastAPI(
    title="Career Development System API",
    description="AI/NLP FastAPI Backend for Resume Analysis, Job Matching, and Mock Interviews.",
    version="1.0.0"
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------------------------------------------------------
# SUPABASE UTILS
# --------------------------------------------------------------------------
def get_supabase_client(authorization: str = Header(None)) -> Client:
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_KEY")
    if not url or not key:
        raise HTTPException(
            status_code=500, 
            detail="Supabase credentials missing. Check backend/.env config."
        )
    
    if authorization:
        # Extract JWT and forward it to Supabase client
        token = authorization.replace("Bearer ", "")
        options = ClientOptions(headers={"Authorization": f"Bearer {token}"})
        return create_client(url, key, options=options)
    
    return create_client(url, key)

# --------------------------------------------------------------------------
# GEMINI AI HELPER
# --------------------------------------------------------------------------
async def query_gemini(prompt: str) -> Optional[str]:
    import asyncio
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return None
    
    # Try modern models with fallback if one is experiencing 503/429 spikes
    models_to_try = [
        "gemini-flash-latest",
        "gemini-3.7-flash",
        "gemini-3.5-flash",
        "gemini-pro-latest"
    ]
    
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    }
    
    for model_name in models_to_try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(url, headers=headers, json=payload, timeout=20.0)
                if response.status_code == 200:
                    result = response.json()
                    candidates = result.get("candidates", [])
                    if candidates and "content" in candidates[0]:
                        return candidates[0]["content"]["parts"][0]["text"]
                elif response.status_code in [429, 503]:
                    print(f"Model {model_name} returned {response.status_code}. Trying next model fallback...")
                    continue
                else:
                    print(f"Model {model_name} failed ({response.status_code}): {response.text[:200]}")
        except Exception as e:
            print(f"Connection error calling {model_name}: {e}. Trying fallback...")
            continue
    
    return None

def clean_json_response(raw_text: str) -> Optional[Dict[str, Any]]:
    if not raw_text:
        return None
    cleaned = raw_text.strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    elif cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    cleaned = cleaned.strip()
    try:
        return json.loads(cleaned)
    except Exception as e:
        print(f"Failed to parse cleaned JSON: {e}. Raw: {raw_text}")
        return None

# --------------------------------------------------------------------------
# 0. WELCOME EMAIL
# --------------------------------------------------------------------------
MOTIVATIONAL_QUOTES = [
    ("The future belongs to those who believe in the beauty of their dreams.", "Eleanor Roosevelt"),
    ("Success is not final, failure is not fatal: it is the courage to continue that counts.", "Winston Churchill"),
    ("Your limitation — it's only your imagination.", "Unknown"),
    ("The only way to do great work is to love what you do.", "Steve Jobs"),
    ("Don't watch the clock; do what it does. Keep going.", "Sam Levenson"),
    ("Believe you can and you're halfway there.", "Theodore Roosevelt"),
    ("It always seems impossible until it's done.", "Nelson Mandela"),
    ("The best time to plant a tree was 20 years ago. The second best time is now.", "Chinese Proverb"),
    ("Hard work beats talent when talent doesn't work hard.", "Tim Notke"),
    ("You are never too old to set another goal or to dream a new dream.", "C.S. Lewis"),
]

class WelcomeEmailRequest(BaseModel):
    email: str
    full_name: str

def _send_email_background(to_email: str, full_name: str):
    """Send welcome email in a background thread so it doesn't block the API response."""
    smtp_email = os.environ.get("SMTP_EMAIL")
    smtp_password = os.environ.get("SMTP_APP_PASSWORD")
    
    if not smtp_email or not smtp_password:
        print("SMTP credentials not configured. Skipping welcome email.")
        return
    
    quote_text, quote_author = random.choice(MOTIVATIONAL_QUOTES)
    first_name = full_name.split()[0] if full_name else "there"
    
    html_body = f"""
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">
      <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 40px 30px; text-align: center;">
        <h1 style="color: #ffffff; font-size: 28px; margin: 0;">🎓 Welcome to SkillBridge AI!</h1>
        <p style="color: #e0e7ff; font-size: 14px; margin-top: 8px;">Your AI-Powered Career Workspace</p>
      </div>
      
      <div style="padding: 30px;">
        <h2 style="color: #1e293b; font-size: 20px;">Hi {first_name}! 👋</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.7;">
          We're thrilled to have you on board! Your account has been successfully created and you're all set to supercharge your career journey.
        </p>
        
        <div style="background: linear-gradient(135deg, #f8fafc, #eef2ff); border-left: 4px solid #4f46e5; border-radius: 12px; padding: 20px; margin: 24px 0;">
          <p style="color: #4f46e5; font-size: 16px; font-style: italic; margin: 0; line-height: 1.6;">
            "{quote_text}"
          </p>
          <p style="color: #6366f1; font-size: 13px; margin: 8px 0 0 0; font-weight: 600;">— {quote_author}</p>
        </div>
        
        <h3 style="color: #1e293b; font-size: 16px; margin-top: 24px;">🚀 Here's what you can do:</h3>
        <ul style="color: #475569; font-size: 14px; line-height: 2; padding-left: 20px;">
          <li><strong>Build ATS-Optimized Resumes</strong> — AI-powered resume builder</li>
          <li><strong>Match Jobs Instantly</strong> — Find your compatibility score</li>
          <li><strong>Practice Mock Interviews</strong> — AI interviewer with real feedback</li>
          <li><strong>Track Your Progress</strong> — Dashboard with career metrics</li>
        </ul>
        
        <div style="text-align: center; margin-top: 30px;">
          <p style="color: #64748b; font-size: 13px;">Start building your dream career today! 🌟</p>
        </div>
      </div>
      
      <div style="background: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="color: #94a3b8; font-size: 12px; margin: 0;">© 2026 SkillBridge AI — AI Career Workspace | Built with ❤️</p>
      </div>
    </div>
    """
    
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"🎉 Welcome to SkillBridge AI, {first_name}! Your career journey starts now"
        msg["From"] = f"SkillBridge AI <{smtp_email}>"
        msg["To"] = to_email
        msg.attach(MIMEText(html_body, "html"))
        
        sent = False
        # Try Port 587 (STARTTLS - standard submission port, works in college/Wi-Fi networks)
        try:
            with smtplib.SMTP("smtp.gmail.com", 587, timeout=15) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(smtp_email, smtp_password)
                server.sendmail(smtp_email, to_email, msg.as_string())
                sent = True
        except Exception as e587:
            print(f"Port 587 attempt failed ({e587}), trying Port 465...")
            # Fallback to Port 465 (SSL)
            with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=15) as server:
                server.login(smtp_email, smtp_password)
                server.sendmail(smtp_email, to_email, msg.as_string())
                sent = True

        if sent:
            print(f"✅ Welcome email sent successfully to {to_email}")
    except Exception as e:
        print(f"❌ Failed to send welcome email to {to_email}: {e}")

@app.post("/api/send-welcome-email")
async def send_welcome_email(req: WelcomeEmailRequest):
    """Send a motivational welcome email to a newly signed-up user."""
    # Fire and forget — send in background thread
    thread = threading.Thread(target=_send_email_background, args=(req.email, req.full_name))
    thread.start()
    return {"status": "ok", "message": f"Welcome email queued for {req.email}"}

# --------------------------------------------------------------------------
# 1. AI RESUME BUILDER & ATS SCORE
# --------------------------------------------------------------------------
@app.post("/api/resume/analyze")
async def analyze_resume(payload: ATSAnalyzeRequest, client: Client = Depends(get_supabase_client)):
    # Fetch Resume from DB
    try:
        res = client.table("resumes").select("*").eq("id", str(payload.resume_id)).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Resume not found")
        resume = res.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database fetch error: {str(e)}")

    content = resume.get("content", {})
    title = resume.get("title", "")
    
    # 1. Collect elements for evaluation
    skills = content.get("skills", [])
    experience = content.get("experience", [])
    education = content.get("education", [])
    projects = content.get("projects", [])
    
    # Attempt AI Scoring with Gemini
    ai_prompt = f"""
    You are an elite, real-world Applicant Tracking System (ATS) algorithm and executive technical recruiter.
    Conduct a thorough, realistic ATS parsing and scoring evaluation of this candidate's resume:
    
    Resume Title: {title}
    Full Resume Content / Structure: {json.dumps(content, indent=2)}
    
    Evaluation Guidelines:
    1. Score the resume realistically between 0.0 to 100.0 based on real industry ATS benchmarks:
       - 85.0 - 98.0: High-quality resume with complete sections (skills, projects, education, experience), clear action verbs, and keyword density.
       - 70.0 - 84.0: Good, competitive resume with solid skills and relevant details, minor areas for improvement.
       - 55.0 - 69.0: Moderate resume with basic skills or missing detailed bullet points/metrics.
       - Below 55.0: Incomplete resume missing multiple crucial sections.
    2. Provide 3-5 concrete strengths.
    3. Provide 3-5 actionable critical feedback points to help the candidate beat enterprise ATS filters.
    4. Provide 4-6 high-impact recommended industry skills to add.

    Output STRICTLY a JSON object with this schema:
    {{
        "ats_score": float, /* Real calculated score from 0.0 to 100.0 (e.g. 84.5) */
        "critical_feedback": [string],
        "strengths": [string],
        "suggested_skills": [string]
    }}
    """
    
    ai_result = await query_gemini(ai_prompt)
    analysis = clean_json_response(ai_result) if ai_result else None
        
    # Standard Rule-based Fallback Analysis
    if not analysis:
        score = 25.0  # Base format score
        feedback = []
        strengths = []
        suggested = []
        
        # Check personal info / summary
        if content.get("full_name") or content.get("name"):
            score += 5
        if content.get("email") or content.get("phone"):
            score += 5
        if content.get("summary") or content.get("headline"):
            score += 10
            strengths.append("Clear executive headline/summary providing quick role context.")
        else:
            feedback.append("Add a concise 2-3 sentence professional summary at the top of your resume.")
        
        # Skills points (up to 25 pts)
        if len(skills) >= 8:
            score += 25
            strengths.append(f"Strong technical skill breadth with {len(skills)} relevant keywords.")
        elif len(skills) >= 4:
            score += 18
            strengths.append("Good core skillset listed.")
            suggested.extend(["Docker", "PostgreSQL", "CI/CD Pipelines", "TypeScript"])
        elif len(skills) > 0:
            score += 10
            feedback.append("Expand your skills section with specific frameworks, libraries, and developer tools.")
            suggested.extend(["Git", "REST APIs", "SQL", "Python", "Cloud Platforms"])
        else:
            feedback.append("No technical skills detected. ATS parsers rely heavily on skill keywords.")
            suggested.extend(["Python", "JavaScript", "SQL", "Git", "Docker"])

        # Experience points (up to 20 pts)
        if len(experience) >= 2:
            score += 20
            strengths.append(f"Solid work history demonstrated across {len(experience)} positions.")
        elif len(experience) == 1:
            score += 14
            strengths.append("Professional experience entry present.")
            feedback.append("Quantify your job achievements with metrics (e.g., improved speed by 30%).")
        else:
            feedback.append("Add internships, part-time roles, or open-source contributions to showcase work experience.")

        # Projects points (up to 20 pts)
        if len(projects) >= 2:
            score += 20
            strengths.append("Hands-on practical capability proven through multiple engineering projects.")
        elif len(projects) == 1:
            score += 12
            feedback.append("Add at least 2 detailed projects highlighting tech stacks and problem-solving impact.")
        else:
            feedback.append("Include practical personal or open-source projects with GitHub links.")

        # Education points (up to 15 pts)
        if education and len(education) > 0:
            score += 15
            strengths.append("Academic background and degree credentials clearly structured.")
        else:
            feedback.append("Add your degree, university name, and graduation year.")

        score = min(round(score, 1), 98.0)
        analysis = {
            "ats_score": score,
            "critical_feedback": feedback,
            "strengths": strengths,
            "suggested_skills": suggested[:5]
        }
    
    # Save the updated ATS Score back to the database
    try:
        client.table("resumes").update({
            "ats_score": analysis["ats_score"]
        }).eq("id", str(payload.resume_id)).execute()
    except Exception as e:
        print(f"Failed to update resume ATS score in DB: {e}")
        
    return analysis

class GenerateJobRequest(BaseModel):
    role: str
    company: Optional[str] = None

@app.post("/api/jobs/search")
async def search_live_jobs(payload: RealJobSearchRequest):
    api_key = os.environ.get("JSEARCH_API_KEY", "ak_dosugtanxwsbkflptvj1mp641a206ei68v3mmgs91ozsw5g")
    
    # 1. Build search query
    query_parts = []
    if payload.query and payload.query.strip():
        query = payload.query.strip()
    else:
        if payload.role and payload.role.strip():
            query_parts.append(payload.role.strip())
        if payload.skills and len(payload.skills) > 0:
            skills_str = " ".join([s.strip() for s in payload.skills[:3] if s.strip()])
            if skills_str:
                query_parts.append(skills_str)
        if payload.location and payload.location.strip():
            query_parts.append(f"in {payload.location.strip()}")
        elif not query_parts:
            query_parts.append("software engineer remote")
        
        query = " ".join(query_parts).strip()
    
    if not query:
        query = "software developer remote"
        
    params = {
        "query": query,
        "page": str(payload.page or 1),
        "num_pages": str(payload.num_pages or 1)
    }
    if payload.employment_type and payload.employment_type.strip():
        params["employment_types"] = payload.employment_type.strip()

    headers = {
        "X-API-Key": api_key
    }

    try:
        async with httpx.AsyncClient(timeout=25.0) as http_client:
            response = await http_client.get(
                "https://api.openwebninja.com/jsearch/search-v2",
                params=params,
                headers=headers
            )
        
        if response.status_code != 200:
            print(f"JSearch API error status: {response.status_code}, response: {response.text[:200]}")
            return {
                "success": False,
                "query": query,
                "count": 0,
                "jobs": [],
                "error": f"JSearch API status {response.status_code}"
            }
            
        data = response.json()
        raw_jobs = []
        if isinstance(data.get("data"), dict):
            raw_jobs = data.get("data", {}).get("jobs", [])
        elif isinstance(data.get("data"), list):
            raw_jobs = data.get("data", [])

        formatted_jobs = []
        for j in raw_jobs:
            # Format salary
            min_sal = j.get("job_min_salary")
            max_sal = j.get("job_max_salary")
            period = j.get("job_salary_period")
            salary_display = None
            if min_sal and max_sal:
                salary_display = f"${int(min_sal):,} - ${int(max_sal):,} / {period or 'yr'}"
            elif min_sal:
                salary_display = f"From ${int(min_sal):,} / {period or 'yr'}"
            elif j.get("job_salary_string"):
                salary_display = j.get("job_salary_string")

            formatted_jobs.append({
                "id": j.get("job_id") or j.get("job_uid") or str(random.randint(10000, 99999)),
                "title": j.get("job_title") or "Position",
                "company": j.get("employer_name") or "Direct Employer",
                "company_logo": j.get("employer_logo"),
                "company_website": j.get("employer_website"),
                "location": j.get("job_location") or j.get("job_city") or ("Remote" if j.get("job_is_remote") else "Worldwide"),
                "city": j.get("job_city"),
                "country": j.get("job_country"),
                "is_remote": bool(j.get("job_is_remote")),
                "employment_type": j.get("job_employment_type") or "Full-time",
                "apply_link": j.get("job_apply_link") or (j.get("apply_options", [{}])[0].get("apply_link") if j.get("apply_options") else None),
                "posted_at": j.get("job_posted_at") or "Recently",
                "description": j.get("job_description") or "",
                "publisher": j.get("job_publisher") or "Job Board",
                "salary": salary_display,
                "highlights": j.get("job_highlights") or {}
            })

        return {
            "success": True,
            "query": query,
            "count": len(formatted_jobs),
            "jobs": formatted_jobs
        }
    except Exception as e:
        print(f"Exception in /api/jobs/search: {e}")
        return {
            "success": False,
            "query": query,
            "count": 0,
            "jobs": [],
            "error": str(e)
        }

@app.post("/api/job-description/generate")
async def generate_job_specification(payload: GenerateJobRequest):
    company = payload.company or random.choice(["Google", "Stripe", "Amazon", "Meta", "Netflix", "Canva", "Atlassian"])
    
    ai_prompt = f"""
    Generate a realistic, detailed job description specification for:
    Job Role: {payload.role}
    Target Company: {company}

    Output a JSON object conforming to this schema:
    {{
        "company": string, /* the company name */
        "title": string, /* the job title */
        "description": string, /* 2-3 paragraphs describing key responsibilities, culture, and team structure */
        "required_skills": [string] /* list of 5-8 key technical tools/skills required (e.g. ["Python", "FastAPI"]) */
    }}
    """
    
    ai_result = await query_gemini(ai_prompt)
    generated = clean_json_response(ai_result) if ai_result else None
    
    if not generated:
        generated = {
            "company": company,
            "title": payload.role,
            "description": f"We are looking for a skilled {payload.role} to join our engineering squad at {company}. You will build high-scale, clean software, and collaborate on system features.",
            "required_skills": ["Python", "Git", "SQL", "REST APIs", "Agile"]
        }
        
    return generated

@app.post("/api/resume/upload")
async def upload_resume(
    user_id: str = Form(...),
    file: UploadFile = File(...),
    client: Client = Depends(get_supabase_client)
):
    # 1. Read file content
    contents = await file.read()
    raw_text = ""
    
    if file.filename.lower().endswith(".pdf"):
        try:
            pdf_file = BytesIO(contents)
            reader = pypdf.PdfReader(pdf_file)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    raw_text += page_text + "\n"
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to parse PDF binary file: {str(e)}")
    else:
        try:
            raw_text = contents.decode("utf-8")
        except Exception:
            try:
                raw_text = contents.decode("latin-1")
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to read file as text: {str(e)}")

    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="Uploaded file is empty or has no readable text.")

    # 2. Extract structured fields using Gemini
    ai_prompt = f"""
    You are an expert AI resume parser. Extract the following raw resume text into a structured JSON object:
    Text:
    {raw_text[:8000]}

    JSON Output Schema:
    {{
        "name": string, /* Candidate's full name, default to "Your Name" if not found */
        "email": string, /* Contact email, default to "" */
        "phone": string, /* Contact phone, default to "" */
        "location": string, /* Contact location, default to "" */
        "title": string, /* Suggested professional title based on experience (e.g. "React Developer Resume") */
        "skills": [string], /* List of technical skills tags, default to [] */
        "education_details": string, /* Summary of degrees, schools, years */
        "experience_details": string, /* Summary of job experience and bullet descriptions */
        "project_details": string /* Summary of personal or engineering projects details */
    }}
    """
    
    ai_result = await query_gemini(ai_prompt)
    parsed_data = clean_json_response(ai_result) if ai_result else None
    
    if not parsed_data:
        parsed_data = {
            "name": "Your Name",
            "email": "",
            "phone": "",
            "location": "",
            "title": "Uploaded Resume",
            "skills": ["Git", "SQL"],
            "education_details": "Qualifications found in file.",
            "experience_details": raw_text[:500] + "...",
            "project_details": "Refer to uploaded file details."
        }

    # 3. Perform ATS analysis to calculate score
    score = 55.0
    skills = parsed_data.get("skills", [])
    if len(skills) > 8: score += 15
    if len(parsed_data.get("experience_details", "")) > 100: score += 20
    if len(parsed_data.get("education_details", "")) > 30: score += 10
    score = min(score, 100.0)

    # 4. Insert into resumes table in Supabase
    try:
        resume_res = client.table("resumes").insert({
            "user_id": user_id,
            "title": parsed_data.get("title", "Uploaded Resume"),
            "template_used": "modern",
            "content": {
                "skills": skills,
                "education_details": parsed_data.get("education_details", ""),
                "experience_details": parsed_data.get("experience_details", ""),
                "project_details": parsed_data.get("project_details", "")
            },
            "ats_score": score,
            "status": "draft"
        }).execute()
        
        saved_resume = resume_res.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database insert error for resume: {str(e)}")

    # 5. Upsert into profiles table to auto-populate personal info
    try:
        client.table("profiles").upsert({
            "id": user_id,
            "full_name": parsed_data.get("name", "Your Name"),
            "email": parsed_data.get("email", ""),
            "phone": parsed_data.get("phone", ""),
            "location": parsed_data.get("location", ""),
            "skills": skills,
            "education": [{"school": "Extracted from file", "degree": parsed_data.get("education_details", "")}],
            "experience": [{"title": parsed_data.get("title", "Role"), "details": parsed_data.get("experience_details", "")}]
        }).execute()
    except Exception as e:
        print(f"Failed to auto-upsert candidate profile details: {e}")

    return {
        "success": True,
        "resume": saved_resume,
        "ats_score": score
    }

# --------------------------------------------------------------------------
# 2. JOB-RESUME MATCHING
# --------------------------------------------------------------------------
@app.post("/api/match")
async def match_resume_to_job(payload: JobMatchRequest, client: Client = Depends(get_supabase_client)):
    # Fetch resume
    res_resume = client.table("resumes").select("*").eq("id", str(payload.resume_id)).execute()
    if not res_resume.data:
        raise HTTPException(status_code=404, detail="Resume not found")
    resume = res_resume.data[0]
    
    # Fetch job description
    res_job = client.table("job_descriptions").select("*").eq("id", str(payload.job_description_id)).execute()
    if not res_job.data:
        raise HTTPException(status_code=404, detail="Job description not found")
    job = res_job.data[0]

    resume_skills = [s.lower().strip() for s in resume.get("content", {}).get("skills", [])]
    job_skills = [s.lower().strip() for s in job.get("required_skills", [])]
    
    ai_prompt = f"""
    You are an AI recruiter. Match this candidate's resume with a job specification:
    Job Title: {job.get('title')}
    Job Company: {job.get('company')}
    Job Description: {job.get('description')}
    Job Required Skills: {job_skills}
    
    Candidate Resume Title: {resume.get('title')}
    Candidate Skills: {resume_skills}
    Candidate Details: {resume.get('content')}

    Evaluate and output a JSON object with this schema:
    {{
        "match_score": float, /* percentage match from 0 to 100 */
        "matched_skills": [string], /* skills present in both */
        "missing_skills": [string], /* skills in job description but missing in resume */
        "recommendations": string /* paragraphs offering concrete resume-building suggestions */
    }}
    """
    
    ai_result = await query_gemini(ai_prompt)
    match_result = clean_json_response(ai_result) if ai_result else None
            
    # Rule-based fallback matcher
    if not match_result:
        matched_skills = []
        missing_skills = []
        
        # Calculate overlap
        for skill in job_skills:
            if skill in resume_skills:
                matched_skills.append(skill.title())
            else:
                missing_skills.append(skill.title())
                
        # Heuristics for scoring
        if job_skills:
            skills_ratio = len(matched_skills) / len(job_skills)
        else:
            skills_ratio = 0.5
            
        score = (skills_ratio * 70.0) + 30.0 # base 30 points if they are looking at it
        score = min(round(score, 1), 100.0)
        
        recommendations = f"To improve your match for the '{job.get('title')}' role at {job.get('company')}, "
        if missing_skills:
            recommendations += f"you should focus on incorporating missing skills such as {', '.join(missing_skills[:3])} into your resume descriptions. "
        recommendations += "Tailor your project descriptions to highlight key technologies used, and align your resume headline with the target role."
        
        match_result = {
            "match_score": score,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "recommendations": recommendations
        }

    # Save match results to database
    try:
        user_id = resume.get("user_id")
        client.table("job_matches").insert({
            "user_id": user_id,
            "resume_id": str(payload.resume_id),
            "job_description_id": str(payload.job_description_id),
            "match_score": match_result["match_score"],
            "matched_skills": match_result["matched_skills"],
            "missing_skills": match_result["missing_skills"],
            "recommendations": match_result["recommendations"]
        }).execute()
    except Exception as e:
        print(f"Failed to save job match record to DB: {e}")
        
    return match_result

# --------------------------------------------------------------------------
# 3. INTERVIEW PREPARATION (MOCK SESSIONS + DYNAMIC QUESTIONS)
# --------------------------------------------------------------------------
@app.post("/api/interview/start")
async def start_interview(payload: StartInterviewRequest, client: Client = Depends(get_supabase_client)):
    # 1. Fetch Resume context (if provided)
    skills = []
    experience = []
    if payload.resume_id:
        res = client.table("resumes").select("*").eq("id", str(payload.resume_id)).execute()
        if res.data:
            content = res.data[0].get("content", {})
            skills = content.get("skills", [])
            experience = content.get("experience", [])

    # 2. Insert interview session record
    try:
        session_res = client.table("interview_sessions").insert({
            "user_id": str(payload.user_id),
            "resume_id": str(payload.resume_id) if payload.resume_id else None,
            "job_role": payload.job_role,
            "domain": payload.domain,
            "status": InterviewStatus.IN_PROGRESS
        }).execute()
        
        session = session_res.data[0]
        session_id = session["id"]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create interview session: {str(e)}")

    company_context = f"Target Company: {payload.target_company}\n" if payload.target_company else ""
    ai_prompt = f"""
    You are an AI technical interviewer. Generate exactly 5 practice questions for this interview:
    Job Role: {payload.job_role}
    Domain: {payload.domain}
    {company_context}Candidate Skills: {skills}
    Candidate Experience: {experience}

    Generate questions covering: 2 Technical, 1 HR, 2 Behavioral.
    If a Target Company is specified, tailor the questions to match the unique interview style and standards of that company (e.g. structured coding/algorithms for Google, leadership principles/behavioral for Amazon, system architecture for Meta, product vision for Stripe, etc.).

    Output a JSON array of objects conforming to this schema:
    [
        {{
            "question_text": string,
            "question_type": "technical" | "hr" | "behavioral",
            "sample_answer": string, /* ideal guidelines */
            "key_points": [string] /* key concepts the user should mention */
        }}
    ]
    """
    
    ai_result = await query_gemini(ai_prompt)
    questions = clean_json_response(ai_result) if ai_result else None
            
    # Fallback default questions
    if not questions:
        questions = [
            {
                "question_text": f"Can you explain your experience working with {skills[0] if skills else 'modern tech stack'} in your previous projects?",
                "question_type": QuestionType.TECHNICAL,
                "sample_answer": "I worked extensively on integrating components, optimizing performance, and building clean interfaces.",
                "key_points": ["Architecture", "Deployment", "Best Practices"]
            },
            {
                "question_text": f"Why are you interested in specializing in the {payload.job_role} role?",
                "question_type": QuestionType.HR,
                "sample_answer": "I have a strong passion for solving problems in this space and hope to grow alongside the company.",
                "key_points": ["Growth", "Alignment", "Values"]
            },
            {
                "question_text": "Describe a time you faced a difficult technical bug or challenge. How did you resolve it?",
                "question_type": QuestionType.BEHAVIORAL,
                "sample_answer": "I structured my troubleshooting path systematically, isolated the module, and verified with tests.",
                "key_points": ["Problem-solving", "Collaboration", "Debugging"]
            },
            {
                "question_text": f"What do you consider the biggest technical challenge in the field of {payload.domain} right now?",
                "question_type": QuestionType.TECHNICAL,
                "sample_answer": "Scalability, data security, and seamless API integrations are currently key challenges.",
                "key_points": ["Scale", "Security", "Optimization"]
            },
            {
                "question_text": "Describe a conflict you had with a team member. How did you handle it?",
                "question_type": QuestionType.BEHAVIORAL,
                "sample_answer": "I initiated a private, respectful discussion to understand their view, finding a collaborative compromise.",
                "key_points": ["Communication", "Empathy", "Conflict resolution"]
            }
        ]

    # Save questions to DB
    db_questions = []
    for q in questions:
        q_data = {
            "session_id": session_id,
            "question_text": q["question_text"],
            "question_type": q["question_type"],
            "sample_answer": q.get("sample_answer", ""),
            "key_points": q.get("key_points", [])
        }
        db_questions.append(q_data)
        
    try:
        saved_qs = client.table("interview_questions").insert(db_questions).execute()
        first_question = saved_qs.data[0]
    except Exception as e:
        # Clean up session on failure
        client.table("interview_sessions").delete().eq("id", session_id).execute()
        raise HTTPException(status_code=500, detail=f"Failed to save questions: {str(e)}")

    return {
        "session_id": session_id,
        "total_questions": len(saved_qs.data),
        "current_question": first_question
    }

@app.post("/api/interview/answer")
async def submit_answer(payload: SubmitAnswerRequest, client: Client = Depends(get_supabase_client)):
    # 1. Fetch the question to get sample answers and grading key points
    q_res = client.table("interview_questions").select("*").eq("id", str(payload.question_id)).execute()
    if not q_res.data:
        raise HTTPException(status_code=404, detail="Question not found")
    question = q_res.data[0]
    
    # 2. Grade answer with AI
    ai_prompt = f"""
    You are an expert technical and behavioral interview coach. Carefully analyze the candidate's answer to this specific question:

    Question: {question.get('question_text')}
    Question Type: {question.get('question_type')}
    Expected Key Concepts: {question.get('key_points')}
    Sample High-Quality Guideline: {question.get('sample_answer')}

    Candidate's Submitted Answer:
    "{payload.user_answer}"

    EVALUATION INSTRUCTIONS:
    1. Analyze the candidate's specific words, examples, and logic in direct relation to the question.
    2. Provide constructive, structured feedback with exactly these three sections:
       - 🎯 What You Covered: Acknowledge specific points or keywords they mentioned.
       - ⚠️ Areas for Improvement: Point out specific missing details (e.g., lack of root cause, missing resolution, lack of metrics or tools, no STAR structure).
       - 💡 Recommended STAR Framework: Provide concrete guidance on how to structure a winning answer (Situation, Task, Action, Result) tailored to this specific scenario.
    3. If the answer is gibberish, empty, or keyboard mash (e.g., "jyhtgrfed", "asdfgh"), give Score = 0 and state clearly that the answer is invalid.
    4. If the answer is a brief attempt (e.g. 1 short sentence), score between 30% - 50% and explain how to expand it.

    Output a JSON object conforming to this schema:
    {{
        "score": float, /* percentage score 0 to 100 */
        "ai_feedback": string /* formatted with the 3 sections using bold headers and clear line breaks */
    }}
    """
    
    ai_result = await query_gemini(ai_prompt)
    grade = clean_json_response(ai_result) if ai_result else None
            
    # Fallback grading (Personalized heuristics when AI is offline)
    if not grade:
        ans_raw = payload.user_answer.strip()
        lower_ans = ans_raw.lower()
        words = ans_raw.split()
        
        # Detect gibberish / low quality
        is_dont_know = any(phrase in lower_ans for phrase in ["don't know", "dont know", "idk", "no idea", "pass", "skip", "nothing"])
        has_too_few_words = len(words) < 4
        vowel_count = sum(1 for c in lower_ans if c in "aeiou")
        is_gibberish = len(words) == 1 and (vowel_count == 0 or (len(lower_ans) > 5 and vowel_count / len(lower_ans) < 0.2))

        if is_gibberish:
            grade = {
                "score": 0.0,
                "ai_feedback": f"❌ Invalid Response\n\nThe text '{ans_raw}' does not contain a meaningful response.\n\n💡 How to answer this question:\n{question.get('sample_answer')}"
            }
        elif is_dont_know or has_too_few_words:
            grade = {
                "score": 10.0,
                "ai_feedback": f"⚠️ Response Too Brief\n\n🎯 What You Covered: Minimal or incomplete input.\n\n⚠️ Areas for Improvement: Interviewers look for concrete examples covering: {', '.join(question.get('key_points', []))}.\n\n💡 Recommended Approach:\nStructure your response with: 1) What the situation was, 2) The specific action you took, and 3) The positive outcome.\nSample guideline: {question.get('sample_answer')}"
            }
        else:
            # Analyze what user actually said
            matched_kp = [kp for kp in question.get("key_points", []) if kp.lower() in lower_ans]
            score = 35.0
            
            if len(words) >= 35:
                score += 25.0
            elif len(words) >= 18:
                score += 15.0
            elif len(words) >= 8:
                score += 5.0
                
            score += min(len(matched_kp) * 15.0, 35.0)
            score = min(score, 100.0)
            
            # Extract user mentioned clues
            user_clues = []
            if "zoom" in lower_ans or "meeting" in lower_ans or "talk" in lower_ans or "call" in lower_ans:
                user_clues.append("initiating communication (meetings/calls)")
            if "time" in lower_ans or "pressure" in lower_ans or "deadline" in lower_ans:
                user_clues.append("maintaining timeline and delivery focus")
            if "bug" in lower_ans or "code" in lower_ans or "test" in lower_ans:
                user_clues.append("technical problem identification")
            if "work" in lower_ans or "team" in lower_ans:
                user_clues.append("general teamwork awareness")
                
            what_covered = ", ".join(user_clues) if user_clues else f"basic response with {len(words)} words"
            
            feedback_parts = [
                f"🎯 What You Covered:\nYou mentioned {what_covered}.",
                f"⚠️ Areas for Improvement:\nYour answer lacks specific details about the root cause, how you actively listened to the other party, and the measurable outcome achieved. Expected core concepts: {', '.join(question.get('key_points', []))}.",
                f"💡 Recommended STAR Framework:\n• Situation: Describe the exact conflict or obstacle.\n• Task: What needed to be resolved without impacting the sprint.\n• Action: How you collaborated and compromised constructively.\n• Result: The positive impact on the project and team dynamic.\n\n📌 Model Guideline:\n\"{question.get('sample_answer')}\""
            ]
            
            grade = {
                "score": score,
                "ai_feedback": "\n\n".join(feedback_parts)
            }

    # 3. Save Response
    try:
        client.table("interview_responses").insert({
            "question_id": str(payload.question_id),
            "session_id": str(payload.session_id),
            "user_answer": payload.user_answer,
            "ai_feedback": grade["ai_feedback"],
            "score": grade["score"]
        }).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error saving response: {str(e)}")

    # 4. Find the next question in the session
    # Select all questions for this session (consistently ordered by ID)
    all_qs = client.table("interview_questions").select("id, question_text, question_type").eq("session_id", str(payload.session_id)).order("id").execute()
    # Select answered question IDs
    ans_qs = client.table("interview_responses").select("question_id").eq("session_id", str(payload.session_id)).execute()
    
    answered_ids = {item["question_id"] for item in ans_qs.data}
    remaining_qs = [q for q in all_qs.data if q["id"] not in answered_ids]
    
    # 5. Handle Interview Completion or Next Question
    if not remaining_qs:
        # Calculate overall score
        scores_res = client.table("interview_responses").select("score").eq("session_id", str(payload.session_id)).execute()
        total_score = sum([item["score"] for item in scores_res.data])
        avg_score = round(total_score / len(scores_res.data), 1) if scores_res.data else 0.0
        
        # Update session status
        client.table("interview_sessions").update({
            "status": InterviewStatus.COMPLETED,
            "overall_score": avg_score,
            "completed_at": datetime.now().isoformat()
        }).eq("id", str(payload.session_id)).execute()
        
        return {
            "completed": True,
            "overall_score": avg_score,
            "feedback": grade["ai_feedback"],
            "score": grade["score"]
        }
        
    return {
        "completed": False,
        "feedback": grade["ai_feedback"],
        "score": grade["score"],
        "next_question": remaining_qs[0]
    }

# --------------------------------------------------------------------------
# HEALTH / METRICS
# --------------------------------------------------------------------------
@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "gemini_enabled": bool(os.environ.get("GEMINI_API_KEY"))
    }
