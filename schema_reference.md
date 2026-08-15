# Career Development System - Database Schema & FastAPI Reference

This reference catalog documents the Supabase PostgreSQL database schemas, RLS details, storage configuration, and matching FastAPI Pydantic models.

---

## 1. Database Table & Column Reference

### `profiles`
Holds general user profile data linked to Supabase Auth.
* **`id`** (`UUID`, Primary Key) - Matches `auth.users.id`
* **`full_name`** (`TEXT`)
* **`email`** (`TEXT`, Unique)
* **`phone`** (`TEXT`, Nullable)
* **`headline`** (`TEXT`, Nullable)
* **`location`** (`TEXT`, Nullable)
* **`education`** (`JSONB` - List of education objects)
* **`skills`** (`TEXT[]` - List of skill tags)
* **`experience`** (`JSONB` - List of job histories)
* **`projects`** (`JSONB` - List of project items)
* **`created_at`** (`TIMESTAMP WITH TIME ZONE`)
* **`updated_at`** (`TIMESTAMP WITH TIME ZONE`)

### `resumes`
Stores resume details, structured content, and generated PDF pointers.
* **`id`** (`UUID`, Primary Key, auto-generated)
* **`user_id`** (`UUID`, Foreign Key -> `profiles.id`)
* **`title`** (`TEXT`)
* **`template_used`** (`TEXT`)
* **`content`** (`JSONB` - Structured JSON used for PDF rendering)
* **`generated_pdf_url`** (`TEXT`, Nullable - Storage link)
* **`ats_score`** (`NUMERIC`, Nullable - e.g., 92.5)
* **`status`** (`TEXT` - Either `'draft'` or `'final'`)
* **`created_at`** (`TIMESTAMP WITH TIME ZONE`)
* **`updated_at`** (`TIMESTAMP WITH TIME ZONE`)

### `job_descriptions`
Allows matching resumes against corporate/system job requirements.
* **`id`** (`UUID`, Primary Key, auto-generated)
* **`user_id`** (`UUID`, Foreign Key -> `profiles.id`, Nullable)
* **`title`** (`TEXT`)
* **`company`** (`TEXT`)
* **`description`** (`TEXT`)
* **`required_skills`** (`TEXT[]`)
* **`created_at`** (`TIMESTAMP WITH TIME ZONE`)

### `job_matches`
Saves results of AI resume-job semantic analysis.
* **`id`** (`UUID`, Primary Key, auto-generated)
* **`user_id`** (`UUID`, Foreign Key -> `profiles.id`)
* **`resume_id`** (`UUID`, Foreign Key -> `resumes.id`)
* **`job_description_id`** (`UUID`, Foreign Key -> `job_descriptions.id`)
* **`match_score`** (`NUMERIC`)
* **`matched_skills`** (`TEXT[]`)
* **`missing_skills`** (`TEXT[]`)
* **`recommendations`** (`TEXT`, Nullable)
* **`created_at`** (`TIMESTAMP WITH TIME ZONE`)

### `interview_sessions`
Represents an instance of mock interview practice.
* **`id`** (`UUID`, Primary Key, auto-generated)
* **`user_id`** (`UUID`, Foreign Key -> `profiles.id`)
* **`resume_id`** (`UUID`, Foreign Key -> `resumes.id`, Nullable)
* **`job_role`** (`TEXT`)
* **`domain`** (`TEXT`)
* **`status`** (`TEXT` - Either `'in_progress'` or `'completed'`)
* **`overall_score`** (`NUMERIC`, Nullable)
* **`created_at`** (`TIMESTAMP WITH TIME ZONE`)
* **`completed_at`** (`TIMESTAMP WITH TIME ZONE`, Nullable)

### `interview_questions`
Questions related to a practice interview session.
* **`id`** (`UUID`, Primary Key, auto-generated)
* **`session_id`** (`UUID`, Foreign Key -> `interview_sessions.id`)
* **`question_text`** (`TEXT`)
* **`question_type`** (`TEXT` - `'technical'`, `'hr'`, or `'behavioral'`)
* **`sample_answer`** (`TEXT`, Nullable)
* **`key_points`** (`TEXT[]`)

### `interview_responses`
User responses and AI critiques for each session question.
* **`id`** (`UUID`, Primary Key, auto-generated)
* **`question_id`** (`UUID`, Foreign Key -> `interview_questions.id`)
* **`session_id`** (`UUID`, Foreign Key -> `interview_sessions.id`)
* **`user_answer`** (`TEXT`)
* **`ai_feedback`** (`TEXT`, Nullable)
* **`score`** (`NUMERIC`, Nullable)
* **`created_at`** (`TIMESTAMP WITH TIME ZONE`)

---

## 2. FastAPI Pydantic Models Reference

Use the following models inside your FastAPI backend (`models.py`) to parse and validate database inputs/outputs:

```python
from datetime import datetime
from typing import List, Optional, Any, Dict
from uuid import UUID
from pydantic import BaseModel, Field, EmailStr
from enum import Enum

# --- Enums ---
class ResumeStatus(str, Enum):
    DRAFT = "draft"
    FINAL = "final"

class InterviewStatus(str, Enum):
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"

class QuestionType(str, Enum):
    TECHNICAL = "technical"
    HR = "hr"
    BEHAVIORAL = "behavioral"

# --- Profiles Models ---
class ProfileBase(BaseModel):
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    education: List[Dict[str, Any]] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    experience: List[Dict[str, Any]] = Field(default_factory=list)
    projects: List[Dict[str, Any]] = Field(default_factory=list)

class ProfileCreate(ProfileBase):
    id: UUID  # Must match Supabase Auth UUID

class Profile(ProfileBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Resumes Models ---
class ResumeBase(BaseModel):
    title: str
    template_used: str = "classic"
    content: Dict[str, Any] = Field(default_factory=dict)
    generated_pdf_url: Optional[str] = None
    ats_score: Optional[float] = None
    status: ResumeStatus = ResumeStatus.DRAFT

class ResumeCreate(ResumeBase):
    pass

class Resume(ResumeBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Job Descriptions Models ---
class JobDescriptionBase(BaseModel):
    title: str
    company: str
    description: str
    required_skills: List[str] = Field(default_factory=list)

class JobDescriptionCreate(JobDescriptionBase):
    pass

class JobDescription(JobDescriptionBase):
    id: UUID
    user_id: Optional[UUID] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Job Matches Models ---
class JobMatchBase(BaseModel):
    resume_id: UUID
    job_description_id: UUID
    match_score: float
    matched_skills: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    recommendations: Optional[str] = None

class JobMatchCreate(JobMatchBase):
    pass

class JobMatch(JobMatchBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Interview Session Models ---
class InterviewSessionBase(BaseModel):
    resume_id: Optional[UUID] = None
    job_role: str
    domain: str
    status: InterviewStatus = InterviewStatus.IN_PROGRESS
    overall_score: Optional[float] = None
    completed_at: Optional[datetime] = None

class InterviewSessionCreate(InterviewSessionBase):
    pass

class InterviewSession(InterviewSessionBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Interview Question Models ---
class InterviewQuestionBase(BaseModel):
    question_text: str
    question_type: QuestionType
    sample_answer: Optional[str] = None
    key_points: List[str] = Field(default_factory=list)

class InterviewQuestionCreate(InterviewQuestionBase):
    session_id: UUID

class InterviewQuestion(InterviewQuestionBase):
    id: UUID
    session_id: UUID

    class Config:
        from_attributes = True

# --- Interview Response Models ---
class InterviewResponseBase(BaseModel):
    user_answer: str
    ai_feedback: Optional[str] = None
    score: Optional[float] = None

class InterviewResponseCreate(InterviewResponseBase):
    question_id: UUID
    session_id: UUID

class InterviewResponse(InterviewResponseBase):
    id: UUID
    created_at: datetime

    class Config:
        from_attributes = True
```
