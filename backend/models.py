from datetime import datetime
from typing import List, Optional, Any, Dict
from uuid import UUID
from pydantic import BaseModel, Field, EmailStr
from enum import Enum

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

# --- Profiles ---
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
    id: UUID

class Profile(ProfileBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Resumes ---
class ResumeBase(BaseModel):
    title: str
    template_used: str = "classic"
    content: Dict[str, Any] = Field(default_factory=dict)
    generated_pdf_url: Optional[str] = None
    ats_score: Optional[float] = None
    status: ResumeStatus = ResumeStatus.DRAFT

class ResumeCreate(ResumeBase):
    user_id: UUID

class Resume(ResumeBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Job Descriptions ---
class JobDescriptionBase(BaseModel):
    title: str
    company: str
    description: str
    required_skills: List[str] = Field(default_factory=list)

class JobDescriptionCreate(JobDescriptionBase):
    user_id: Optional[UUID] = None

class JobDescription(JobDescriptionBase):
    id: UUID
    user_id: Optional[UUID] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- Job Matches ---
class JobMatchBase(BaseModel):
    resume_id: UUID
    job_description_id: UUID
    match_score: float
    matched_skills: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    recommendations: Optional[str] = None

class JobMatchCreate(JobMatchBase):
    user_id: UUID

class JobMatch(JobMatchBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Interview Sessions ---
class InterviewSessionBase(BaseModel):
    resume_id: Optional[UUID] = None
    job_role: str
    domain: str
    status: InterviewStatus = InterviewStatus.IN_PROGRESS
    overall_score: Optional[float] = None
    completed_at: Optional[datetime] = None

class InterviewSessionCreate(InterviewSessionBase):
    user_id: UUID

class InterviewSession(InterviewSessionBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# --- Interview Questions ---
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

# --- Interview Responses ---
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

# --- API Interaction DTOs ---
class ATSAnalyzeRequest(BaseModel):
    resume_id: UUID

class JobMatchRequest(BaseModel):
    resume_id: UUID
    job_description_id: UUID

class StartInterviewRequest(BaseModel):
    user_id: UUID
    resume_id: Optional[UUID] = None
    job_role: str
    domain: str
    target_company: Optional[str] = None

class SubmitAnswerRequest(BaseModel):
    session_id: UUID
    question_id: UUID
    user_answer: str

class RealJobSearchRequest(BaseModel):
    query: Optional[str] = None
    role: Optional[str] = None
    skills: Optional[List[str]] = Field(default_factory=list)
    location: Optional[str] = None
    employment_type: Optional[str] = None
    page: Optional[int] = 1
    num_pages: Optional[int] = 1
