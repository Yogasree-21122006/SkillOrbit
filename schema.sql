-- ==========================================
-- CAREER DEVELOPMENT SYSTEM SCHEMA MIGRATION
-- ==========================================
-- Description: Core schema including profiles, resumes, job descriptions, 
--              job matches, interview sessions, questions, and responses.
-- Features: 
--   - Supabase Auth integration via `profiles`
--   - Row Level Security (RLS) policies on all tables
--   - Supabase Storage private bucket configuration for 'resumes'
--   - Automated updated_at triggers
--   - Database indexes for optimized lookup speeds
-- ==========================================

-- ------------------------------------------
-- 1. TRIGGERS & HELPERS DEFINITION
-- ------------------------------------------

-- Helper function to auto-update updated_at timestamp columns
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------
-- 2. CORE TABLES CREATION
-- ------------------------------------------

-- Table: profiles
-- Purpose: Holds user profile data linked directly to Supabase Auth users.
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    headline TEXT,
    location TEXT,
    avatar_url TEXT,
    education JSONB DEFAULT '[]'::jsonb NOT NULL,
    skills TEXT[] DEFAULT '{}'::text[] NOT NULL,
    experience JSONB DEFAULT '[]'::jsonb NOT NULL,
    projects JSONB DEFAULT '[]'::jsonb NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

COMMENT ON TABLE public.profiles IS 'Extended user profile details connected to Supabase Auth users.';

-- Table: resumes
-- Purpose: Holds structured resume data used for CV generation and PDF storage.
CREATE TABLE public.resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    template_used TEXT DEFAULT 'classic' NOT NULL,
    content JSONB DEFAULT '{}'::jsonb NOT NULL, -- structured JSON used to build the PDF
    generated_pdf_url TEXT,                     -- Supabase Storage private PDF path
    ats_score NUMERIC(5,2),                     -- Resume score out of 100
    status TEXT DEFAULT 'draft' NOT NULL CHECK (status IN ('draft', 'final')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

COMMENT ON TABLE public.resumes IS 'Resumes built by users including structured data and links to generated PDFs.';

-- Table: job_descriptions
-- Purpose: Job descriptions uploaded by users for resume matching, or system-seeded jobs.
CREATE TABLE public.job_descriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL, -- NULL if seeded by the system
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    description TEXT NOT NULL,
    required_skills TEXT[] DEFAULT '{}'::text[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

COMMENT ON TABLE public.job_descriptions IS 'Job specifications for resume scoring and skill gap analysis.';

-- Table: job_matches
-- Purpose: Holds the evaluation results of matching a resume to a job description.
CREATE TABLE public.job_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    resume_id UUID NOT NULL REFERENCES public.resumes(id) ON DELETE CASCADE,
    job_description_id UUID NOT NULL REFERENCES public.job_descriptions(id) ON DELETE CASCADE,
    match_score NUMERIC(5,2) NOT NULL, -- matching percentage (e.g. 85.50)
    matched_skills TEXT[] DEFAULT '{}'::text[] NOT NULL,
    missing_skills TEXT[] DEFAULT '{}'::text[] NOT NULL,
    recommendations TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

COMMENT ON TABLE public.job_matches IS 'Skill matching and semantic similarity analysis records.';

-- Table: interview_sessions
-- Purpose: Captures a mock interview session for a user.
CREATE TABLE public.interview_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    resume_id UUID REFERENCES public.resumes(id) ON DELETE SET NULL, -- Optional context
    job_role TEXT NOT NULL,
    domain TEXT NOT NULL,
    status TEXT DEFAULT 'in_progress' NOT NULL CHECK (status IN ('in_progress', 'completed')),
    overall_score NUMERIC(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE public.interview_sessions IS 'Mock interview practice sessions containing metadata and overall evaluation.';

-- Table: interview_questions
-- Purpose: Questions generated/associated with a specific interview session.
CREATE TABLE public.interview_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.interview_sessions(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type TEXT NOT NULL CHECK (question_type IN ('technical', 'hr', 'behavioral')),
    sample_answer TEXT,
    key_points TEXT[] DEFAULT '{}'::text[] NOT NULL
);

COMMENT ON TABLE public.interview_questions IS 'Specific AI-generated or system questions assigned to a practice session.';

-- Table: interview_responses
-- Purpose: User answers and detailed AI feedback for each interview question.
CREATE TABLE public.interview_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES public.interview_questions(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES public.interview_sessions(id) ON DELETE CASCADE,
    user_answer TEXT NOT NULL,
    ai_feedback TEXT,
    score NUMERIC(5,2), -- Individual response score
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

COMMENT ON TABLE public.interview_responses IS 'User answers and granular feedback/scores for each question in a session.';

-- ------------------------------------------
-- 3. INDEXES FOR QUERY OPTIMIZATION
-- ------------------------------------------

CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_resumes_user_id ON public.resumes(user_id);
CREATE INDEX idx_job_descriptions_user_id ON public.job_descriptions(user_id);
CREATE INDEX idx_job_matches_user_id ON public.job_matches(user_id);
CREATE INDEX idx_job_matches_resume_id ON public.job_matches(resume_id);
CREATE INDEX idx_job_matches_job_description_id ON public.job_matches(job_description_id);
CREATE INDEX idx_interview_sessions_user_id ON public.interview_sessions(user_id);
CREATE INDEX idx_interview_questions_session_id ON public.interview_questions(session_id);
CREATE INDEX idx_interview_responses_question_id ON public.interview_responses(question_id);
CREATE INDEX idx_interview_responses_session_id ON public.interview_responses(session_id);

-- ------------------------------------------
-- 4. AUTOMATED TIMESTAMP TRIGGERS
-- ------------------------------------------

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER update_resumes_updated_at
    BEFORE UPDATE ON public.resumes
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

-- ------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_descriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_responses ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can manage their own profile"
    ON public.profiles FOR ALL
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Resumes Policies
CREATE POLICY "Users can manage their own resumes"
    ON public.resumes FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Job Descriptions Policies
-- Authenticated users can view all job descriptions (public library + their own)
CREATE POLICY "Authenticated users can view job descriptions"
    ON public.job_descriptions FOR SELECT
    TO authenticated
    USING (true);

-- Users can only modify/delete their own job descriptions
CREATE POLICY "Users can manage their own job descriptions"
    ON public.job_descriptions FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Job Matches Policies
CREATE POLICY "Users can manage their own job matches"
    ON public.job_matches FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Interview Sessions Policies
CREATE POLICY "Users can manage their own interview sessions"
    ON public.interview_sessions FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Interview Questions Policies
-- Access allowed if the session belongs to the user
CREATE POLICY "Users can manage questions belonging to their sessions"
    ON public.interview_questions FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.interview_sessions
            WHERE public.interview_sessions.id = interview_questions.session_id
              AND public.interview_sessions.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.interview_sessions
            WHERE public.interview_sessions.id = interview_questions.session_id
              AND public.interview_sessions.user_id = auth.uid()
        )
    );

-- Interview Responses Policies
-- Access allowed if the session belongs to the user
CREATE POLICY "Users can manage responses belonging to their sessions"
    ON public.interview_responses FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.interview_sessions
            WHERE public.interview_sessions.id = interview_responses.session_id
              AND public.interview_sessions.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.interview_sessions
            WHERE public.interview_sessions.id = interview_responses.session_id
              AND public.interview_sessions.user_id = auth.uid()
        )
    );

-- ------------------------------------------
-- 6. SUPABASE STORAGE PRIVATE BUCKET CONFIGURATION
-- ------------------------------------------

-- Create the private bucket 'resumes'
INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', false)
ON CONFLICT (id) DO NOTHING;

-- RLS policy to allow users to manage files in their own folder in the 'resumes' bucket.
-- Folder naming convention: bucket_id/user_id/filename.pdf
-- The first folder name split_part(name, '/', 1) must match the user's UUID.
CREATE POLICY "Users can manage files inside their own folder"
    ON storage.objects FOR ALL
    TO authenticated
    USING (
        bucket_id = 'resumes'
        AND split_part(name, '/', 1) = auth.uid()::text
    )
    WITH CHECK (
        bucket_id = 'resumes'
        AND split_part(name, '/', 1) = auth.uid()::text
    );

-- ------------------------------------------
-- 7. AUTOMATED PROFILE CREATION TRIGGER (OPTIONAL / RECOMMENDED)
-- ------------------------------------------
-- When a user registers with Supabase Auth, this trigger automatically creates
-- a record in the profiles table. Un-comment if you wish to enable this behavior.

/*
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, headline, location)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'New Professional'),
        NEW.email,
        '',
        ''
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
*/
