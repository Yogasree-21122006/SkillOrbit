import os
import json
import random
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
    
    # Using the stable Gemini 1.5 Flash text model
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [{
            "parts": [{"text": prompt}]
        }],
        "generationConfig": {
            "responseMimeType": "application/json"
        }
    }
    
    max_retries = 3
    for attempt in range(max_retries):
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(url, headers=headers, json=payload, timeout=25.0)
                if response.status_code == 200:
                    result = response.json()
                    return result["candidates"][0]["content"]["parts"][0]["text"]
                elif response.status_code in [429, 503] and attempt < max_retries - 1:
                    print(f"Gemini API returned status code {response.status_code}. Retrying in 1s (attempt {attempt + 1}/{max_retries})...")
                    await asyncio.sleep(1.0)
                else:
                    print(f"Gemini API returned status code {response.status_code}: {response.text}")
                    break
        except (httpx.RequestError, asyncio.TimeoutError) as e:
            if attempt < max_retries - 1:
                print(f"Connection error during Gemini query: {e}. Retrying in 1s...")
                await asyncio.sleep(1.0)
            else:
                print(f"Failed to query Gemini after {max_retries} attempts due to exception: {e}")
    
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
    You are an expert ATS (Applicant Tracking System) reviewer. Analyze this resume structured content:
    Title: {title}
    Skills: {skills}
    Experience: {experience}
    Education: {education}
    Projects: {projects}

    Evaluate it and output a JSON object with this schema:
    {{
        "ats_score": float, /* score from 0 to 100 */
        "critical_feedback": [string], /* areas of improvement */
        "strengths": [string], /* what was done well */
        "suggested_skills": [string] /* missing industry skills to add */
    }}
    """
    
    ai_result = await query_gemini(ai_prompt)
    analysis = clean_json_response(ai_result) if ai_result else None
        
    # Standard Rule-based Fallback Analysis
    if not analysis:
        # Simple heuristic calculations
        score = 40.0
        feedback = []
        strengths = []
        suggested = []
        
        # Skill points
        if len(skills) > 10:
            score += 15
            strengths.append("Diverse list of industry technical skills represented.")
        elif len(skills) > 5:
            score += 10
            suggested.append("Consider listing more advanced tools/technologies.")
        else:
            feedback.append("Skills section is empty or too short. Include more domain-specific skills.")
            suggested.extend(["Git", "SQL", "REST APIs", "Python", "Cloud Architecture"])
            
        # Experience points
        if len(experience) > 2:
            score += 20
            strengths.append(f"Demonstrates consistent professional trajectory with {len(experience)} roles.")
        elif len(experience) == 1:
            score += 10
            feedback.append("Single career entry. Elaborate more on projects or internships.")
        else:
            feedback.append("No professional history specified. Add internship or volunteer roles.")
            
        # Education points
        if education:
            score += 15
            strengths.append("Academic qualifications listed clearly.")
        else:
            feedback.append("Add your formal degrees, diplomas or bootcamps.")
            
        # Projects points
        if len(projects) >= 2:
            score += 10
            strengths.append("Practical experience shown through multiple projects.")
        else:
            feedback.append("Add more personal or work-related projects to demonstrate hands-on skill.")
            
        # Cap score at 100
        score = min(score, 100.0)
        analysis = {
            "ats_score": round(score, 1),
            "critical_feedback": feedback,
            "strengths": strengths,
            "suggested_skills": suggested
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
    You are an AI interviewer grading a candidate's answer:
    Question: {question.get('question_text')}
    Ideal Answers/Sample: {question.get('sample_answer')}
    Target Key Points: {question.get('key_points')}
    
    Candidate Answer: {payload.user_answer}

    Assess the answer. Output a JSON object:
    {{
        "score": float, /* score out of 100 */
        "ai_feedback": string /* detailed feedback including what they did well and how to improve. If their answer indicates they do not know, is empty, or is completely wrong/vague, grade it low (0-15%) and provide the correct/suggested answer guidelines so they can learn. */
    }}
    """
    
    ai_result = await query_gemini(ai_prompt)
    grade = clean_json_response(ai_result) if ai_result else None
            
    # Fallback grading
    if not grade:
        lower_ans = payload.user_answer.lower().strip()
        is_ignorant = "don't know" in lower_ans or "dont know" in lower_ans or len(lower_ans) < 6
        
        if is_ignorant:
            score = 10.0
            feedback = f"Vague or empty response. To answer this correctly, you should discuss key concepts: {', '.join(question.get('key_points', []))}. Expected guidelines: {question.get('sample_answer')}"
        else:
            score = 50.0
            words = payload.user_answer.strip().split()
            
            # Word count check
            if len(words) > 30:
                score += 20
            elif len(words) > 10:
                score += 10
                
            # Key point matching
            matched_kp = []
            for kp in question.get("key_points", []):
                if kp.lower() in payload.user_answer.lower():
                    score += 10
                    matched_kp.append(kp)
                    
            score = min(score, 100.0)
            feedback = f"Good attempt. You covered keywords: {', '.join(matched_kp) if matched_kp else 'general concepts'}. "
            if score < 70:
                feedback += f"Try to structure your response using the STAR method. Expected guidelines: {question.get('sample_answer')}"
            else:
                feedback += "Strong answer showing direct engagement with the core prompt questions."
            
        grade = {
            "score": score,
            "ai_feedback": feedback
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
