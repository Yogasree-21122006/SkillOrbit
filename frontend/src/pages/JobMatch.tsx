import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { AlertBanner } from '../components/AlertBanner';
import { SkillChip } from '../components/SkillChip';
import { ArrowLeft, Sparkles, Award, Search, ExternalLink, ArrowRight } from 'lucide-react';

export const JobMatch: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState<any>(null);
  const [job, setJob] = useState<any>(null);
  const [resume, setResume] = useState<any>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const fetchMatchDetails = async () => {
      if (!id) return;
      try {
        // 1. Get Match record
        const { data: matchData, error: matchError } = await supabase
          .from('job_matches')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (matchError) throw matchError;
        if (!matchData) {
          throw new Error('Match record not found.');
        }

        setMatch(matchData);

        // 2. Get Job details
        const { data: jobData, error: jobError } = await supabase
          .from('job_descriptions')
          .select('*')
          .eq('id', matchData.job_description_id)
          .maybeSingle();

        if (jobError) throw jobError;
        setJob(jobData);

        // 3. Get Resume details (for ATS score!)
        const { data: resumeData, error: resumeError } = await supabase
          .from('resumes')
          .select('title, ats_score, content')
          .eq('id', matchData.resume_id)
          .maybeSingle();

        if (!resumeError && resumeData) {
          setResume(resumeData);
        }
      } catch (err: any) {
        setAlert({ type: 'error', message: err.message || 'Failed to fetch match details.' });
      } finally {
        setLoading(false);
      }
    };

    fetchMatchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (alert || !match) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-4">
        {alert && <AlertBanner type={alert.type} message={alert.message} />}
        <button
          onClick={() => navigate('/job-search')}
          className="inline-flex items-center gap-1.5 text-indigo-600 font-semibold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Matcher
        </button>
      </div>
    );
  }

  const score = match.match_score || 0;
  
  // Color configuration based on score
  let ringColor = 'stroke-red-500 text-red-600';
  let bgColor = 'bg-red-50 text-red-950 border-red-200';
  if (score >= 80) {
    ringColor = 'stroke-emerald-500 text-emerald-600';
    bgColor = 'bg-emerald-50 text-emerald-950 border-emerald-200';
  } else if (score >= 60) {
    ringColor = 'stroke-amber-500 text-amber-600';
    bgColor = 'bg-amber-50 text-amber-950 border-amber-200';
  }

  // Generate suggested roles for web search based on resume skills / target title
  const jobTitle = job?.title || 'Software Engineer';
  const searchRoles = [
    jobTitle,
    `${jobTitle} Specialist`,
    resume?.content?.skills && resume.content.skills.length > 0
      ? `${resume.content.skills[0]} Engineer`
      : 'Technical Developer'
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header Back Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/job-search')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Match Compatibility Scorecard</h1>
          <p className="text-xs text-slate-400">Match evaluation ID: {id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left score metric column */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-4">
            <h3 className="font-extrabold text-slate-900 text-base">Overall Compatibility</h3>
            
            {/* Radial circular indicator */}
            <div className="relative h-32 w-32">
              <svg className="h-full w-full" viewBox="0 0 36 36">
                <path
                  className="stroke-slate-100"
                  strokeWidth="3"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={`${ringColor} transition-all duration-500`}
                  strokeWidth="3"
                  strokeDasharray={`${score}, 100`}
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-2xl font-black text-slate-900">{score}%</span>
                <span className="text-3xs text-slate-400 uppercase tracking-widest font-bold">MATCH</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed px-4">
              Candidate skills match for the target role <strong>{job?.title || 'Job Role'}</strong> at <strong>{job?.company || 'Company'}</strong>.
            </p>
          </div>

          {/* New Resume ATS Score Badge Card */}
          {resume && (
            <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-5 flex flex-col items-center justify-center text-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Resume ATS Score</span>
              <span className="text-2xl font-black text-indigo-600">{resume.ats_score || 'N/A'}%</span>
              <span className="text-[10px] text-slate-505 font-semibold truncate max-w-full">"{resume.title}"</span>
            </div>
          )}

          {/* Practice Interview link */}
          <button
            onClick={() => navigate(`/interview/new?role=${encodeURIComponent(job?.title || '')}&domain=${encodeURIComponent(job?.company || '')}&company=${encodeURIComponent(job?.company || '')}`)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3.5 text-xs font-bold text-white shadow-md transition"
          >
            <span>Practice Mock Interview</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Right Details details column */}
        <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 sm:col-span-2 space-y-6">
          
          {/* Skills highlight chip blocks */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3">Matched Competencies</h4>
            <div className="flex flex-wrap gap-1.5">
              {match.matched_skills && match.matched_skills.length > 0 ? (
                match.matched_skills.map((s: string, i: number) => (
                  <SkillChip key={i} name={s} variant="matched" />
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No direct competency match overlaps found.</span>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3">Identified Competency Gaps</h4>
            <div className="flex flex-wrap gap-1.5">
              {match.missing_skills && match.missing_skills.length > 0 ? (
                match.missing_skills.map((s: string, i: number) => (
                  <SkillChip key={i} name={s} variant="missing" />
                ))
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Perfect match!
                </span>
              )}
            </div>
          </div>

          {/* AI Bridge Recommendations */}
          <div className={`border rounded-2xl p-5 space-y-2 ${bgColor}`}>
            <h4 className="font-extrabold flex items-center gap-1.5 text-sm uppercase tracking-wider">
              <Sparkles className="h-4 w-4" />
              AI Match Recommendations
            </h4>
            <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line font-medium">
              {match.recommendations || 'Tailoring recommendations currently processing.'}
            </p>
          </div>

          {/* New Career Search Explorer Card */}
          <div className="border border-indigo-100 bg-indigo-50/20 rounded-2xl p-5 space-y-4">
            <h4 className="font-extrabold flex items-center gap-1.5 text-sm uppercase tracking-wider text-indigo-950">
              <Search className="h-4 w-4 text-indigo-600" />
              Live Internet Job Explorer
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Based on your resume skills and ATS evaluations, here are the most suitable job roles to explore online:
            </p>

            <div className="space-y-3">
              {searchRoles.map((role, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-4 shadow-3xs">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">Option #{idx+1}</span>
                    <h5 className="font-extrabold text-xs text-slate-800 mt-1">{role}</h5>
                  </div>
                  
                  {/* Search Job Links */}
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(role)}+jobs`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 px-2 py-1 text-3xs font-bold transition shadow-3xs"
                      title="Search Google Jobs"
                    >
                      Google <ExternalLink className="h-2.5 w-2.5 text-slate-400" />
                    </a>
                    <a
                      href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 px-2 py-1 text-3xs font-bold transition shadow-3xs"
                      title="Search LinkedIn"
                    >
                      LinkedIn <ExternalLink className="h-2.5 w-2.5 text-slate-400" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

// SVG fallback helper component
const CheckCircle2: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
