import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { 
  Search, 
  Briefcase, 
  MapPin, 
  ExternalLink, 
  Sparkles, 
  Clock, 
  DollarSign, 
  ArrowRight, 
  RotateCw, 
  X, 
  Globe, 
  Zap, 
  ChevronDown,
  ChevronUp,
  FileCheck2
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import apiClient from '../lib/apiClient';

interface LiveJob {
  id: string;
  title: string;
  company: string;
  company_logo?: string | null;
  company_website?: string | null;
  location: string;
  city?: string;
  country?: string;
  is_remote: boolean;
  employment_type: string;
  apply_link?: string | null;
  posted_at: string;
  description: string;
  publisher: string;
  salary?: string | null;
}

export const JobSearch: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  
  // Tabs
  const [activeTab, setActiveTab] = useState<'live' | 'custom'>('live');

  // Resume state
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState('');
  
  // Real Job Search inputs
  const [searchRole, setSearchRole] = useState('Python Developer');
  const [searchLocation, setSearchLocation] = useState('Remote');
  const [searchSkills, setSearchSkills] = useState<string[]>([]);
  const [skillTagInput, setSkillTagInput] = useState('');
  const [employmentType, setEmploymentType] = useState('FULLTIME');
  
  // Real Job Search Results & State
  const [liveJobs, setLiveJobs] = useState<LiveJob[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchQueryUsed, setSearchQueryUsed] = useState('');
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [matchingJobId, setMatchingJobId] = useState<string | null>(null);

  // Custom Match fields
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [customLoading, setCustomLoading] = useState(false);

  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Quick preset locations
  const locationPresets = ['Remote', 'India', 'Bangalore', 'Chennai', 'United States', 'Singapore', 'London'];

  // Load user resumes
  useEffect(() => {
    const loadResumes = async () => {
      if (!session) return;
      try {
        const { data, error } = await supabase
          .from('resumes')
          .select('id, title, content')
          .eq('user_id', session.user.id)
          .order('updated_at', { ascending: false });

        if (error) throw error;
        setResumes(data || []);
        if (data && data.length > 0) {
          setSelectedResume(data[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadResumes();
  }, [session]);

  // Sync skills when selected resume changes
  useEffect(() => {
    if (selectedResume && resumes.length > 0) {
      const selected = resumes.find(r => r.id === selectedResume);
      if (selected && selected.content && selected.content.skills) {
        setRequiredSkills(selected.content.skills);
        if (searchSkills.length === 0) {
          setSearchSkills(selected.content.skills.slice(0, 4));
        }
      }
    }
  }, [selectedResume, resumes]);

  // --- Real-world live job search ---
  const handleLiveJobSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchRole.trim() && searchSkills.length === 0) {
      setAlert({ type: 'error', message: 'Please enter a target Job Role or at least one Skill tag.' });
      return;
    }

    setAlert(null);
    setSearchLoading(true);
    setHasSearched(true);

    try {
      const res = await apiClient.post('/api/jobs/search', {
        role: searchRole.trim(),
        skills: searchSkills,
        location: searchLocation.trim(),
        employment_type: employmentType === 'ALL' ? null : employmentType,
        page: 1,
        num_pages: 1
      });

      if (res.data && res.data.success) {
        setLiveJobs(res.data.jobs || []);
        setSearchQueryUsed(res.data.query || `${searchRole} in ${searchLocation}`);
        if ((res.data.jobs || []).length === 0) {
          setAlert({ type: 'error', message: 'No live jobs found matching this criteria. Try changing role or location.' });
        }
      } else {
        throw new Error(res.data?.error || 'Failed to fetch live jobs.');
      }
    } catch (err: any) {
      setAlert({ type: 'error', message: err.response?.data?.detail || err.message || 'Error connecting to live job search API.' });
      setLiveJobs([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // Quick add skill tag for search
  const handleAddSearchSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = skillTagInput.trim().replace(/,/g, '');
      if (val && !searchSkills.includes(val)) {
        setSearchSkills([...searchSkills, val]);
      }
      setSkillTagInput('');
    }
  };

  const handleRemoveSearchSkill = (index: number) => {
    const updated = [...searchSkills];
    updated.splice(index, 1);
    setSearchSkills(updated);
  };

  // Sync skills from selected resume into search
  const handleAutoFillFromResume = () => {
    const selected = resumes.find(r => r.id === selectedResume);
    if (selected && selected.content && selected.content.skills) {
      setSearchSkills(selected.content.skills.slice(0, 5));
      setAlert({ type: 'success', message: 'Skills loaded from your resume!' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  // Match resume directly against a Real-World Job Card
  const handleMatchLiveJob = async (job: LiveJob) => {
    if (!session) return;
    if (!selectedResume) {
      setAlert({ type: 'error', message: 'Please select a source resume first to match with this job.' });
      return;
    }

    setMatchingJobId(job.id);
    setAlert(null);

    try {
      // 1. Save this real job to Supabase job_descriptions
      const { data: jobData, error: jobError } = await supabase
        .from('job_descriptions')
        .insert({
          user_id: session.user.id,
          title: job.title,
          company: job.company,
          description: job.description || `Real-world position at ${job.company} (${job.location}).`,
          required_skills: searchSkills.length > 0 ? searchSkills : [job.title],
        })
        .select()
        .single();

      if (jobError) throw jobError;

      // 2. Call backend Match endpoint
      await apiClient.post('/api/match', {
        resume_id: selectedResume,
        job_description_id: jobData.id,
      });

      // 3. Query the generated match record
      const { data: matchData, error: matchError } = await supabase
        .from('job_matches')
        .select('id')
        .eq('resume_id', selectedResume)
        .eq('job_description_id', jobData.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (matchError || !matchData) {
        throw new Error('Match completed, but failed to retrieve record.');
      }

      // Navigate to results
      navigate(`/job-match/${matchData.id}`);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Job match analysis failed.' });
    } finally {
      setMatchingJobId(null);
    }
  };

  // --- Custom Job Matcher Logic ---
  const handleAutoGenerateJob = async () => {
    if (!jobTitle) {
      setAlert({ type: 'error', message: 'Please enter a Target Job Title first.' });
      return;
    }
    setAlert(null);
    setAiGenerating(true);
    try {
      const res = await apiClient.post('/api/job-description/generate', {
        role: jobTitle,
        company: company || null
      });
      setCompany(res.data.company || '');
      setDescription(res.data.description || '');
      setRequiredSkills(res.data.required_skills || []);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'AI job generation failed.' });
    } finally {
      setAiGenerating(false);
    }
  };

  const handleRunCustomMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (!selectedResume) {
      setAlert({ type: 'error', message: 'Please select a resume before matching.' });
      return;
    }

    setAlert(null);
    setCustomLoading(true);

    const finalCompany = company.trim() || 'Tech Corporation';
    const finalDescription = description.trim() || `Opportunity details for a ${jobTitle} specialist.`;

    try {
      const { data: jobData, error: jobError } = await supabase
        .from('job_descriptions')
        .insert({
          user_id: session.user.id,
          title: jobTitle,
          company: finalCompany,
          description: finalDescription,
          required_skills: requiredSkills,
        })
        .select()
        .single();

      if (jobError) throw jobError;

      await apiClient.post('/api/match', {
        resume_id: selectedResume,
        job_description_id: jobData.id,
      });

      const { data: matchData, error: matchError } = await supabase
        .from('job_matches')
        .select('id')
        .eq('resume_id', selectedResume)
        .eq('job_description_id', jobData.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (matchError || !matchData) {
        throw new Error('Match completed, but failed to find match record.');
      }

      navigate(`/job-match/${matchData.id}`);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Job match analysis failed.' });
    } finally {
      setCustomLoading(false);
    }
  };

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = skillInput.trim().replace(/,/g, '');
      if (val && !requiredSkills.includes(val)) {
        setRequiredSkills([...requiredSkills, val]);
      }
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (index: number) => {
    const updated = [...requiredSkills];
    updated.splice(index, 1);
    setRequiredSkills(updated);
  };

  // Helper to generate initials for avatar placeholder
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .slice(0, 2)
      .map(n => n[0])
      .join('')
      .toUpperCase() || 'JB';
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      
      {/* ─── Hero Header Section ─── */}
      <div className="bg-gradient-to-b from-indigo-900 via-indigo-950 to-slate-900 text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 border-b border-indigo-800/40 relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-24 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-6xl relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Live Openings Search & Resume Fit Analyzer</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Find Real-World Jobs & Test Fit
              </h1>
              <p className="text-sm sm:text-base text-indigo-200/80 leading-relaxed">
                Search live real-world listings filtered by your role & skills, then run 1-click ATS match evaluation against your resume.
              </p>
            </div>

            {/* Active Resume Picker Pill */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 flex flex-col gap-1.5 shrink-0 max-w-xs">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-indigo-200">
                <span className="flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-indigo-400" /> Active Resume:
                </span>
              </div>
              <select
                value={selectedResume}
                onChange={(e) => setSelectedResume(e.target.value)}
                className="text-xs font-semibold text-white bg-slate-900/80 border border-indigo-400/30 rounded-xl px-3 py-2 outline-none cursor-pointer hover:border-indigo-400 transition"
              >
                {resumes.length === 0 ? (
                  <option value="">No resumes found</option>
                ) : (
                  resumes.map((r) => (
                    <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                      {r.title}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('live')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'live'
                  ? 'bg-white text-indigo-950 shadow-md shadow-indigo-950/20'
                  : 'bg-white/10 text-indigo-200 hover:bg-white/15'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Live Job Search (JSearch API)</span>
              <span className="bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                Live
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('custom')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
                activeTab === 'custom'
                  ? 'bg-white text-indigo-950 shadow-md shadow-indigo-950/20'
                  : 'bg-white/10 text-indigo-200 hover:bg-white/15'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Custom ATS Fit Matcher</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Main Content Body ─── */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-6">
        
        {alert && <AlertBanner type={alert.type} message={alert.message} />}

        {/* ═══ TAB 1: LIVE REAL-WORLD SEARCH ═══ */}
        {activeTab === 'live' && (
          <div className="space-y-6">
            
            {/* Search Filter Card */}
            <form 
              onSubmit={handleLiveJobSearch} 
              className="bg-white border border-slate-200/90 shadow-xl shadow-slate-200/50 rounded-3xl p-5 sm:p-7 space-y-5"
            >
              {/* Primary Search Inputs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                
                {/* Role / Title */}
                <div className="md:col-span-5 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Target Job Title / Role
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchRole}
                      onChange={(e) => setSearchRole(e.target.value)}
                      placeholder="e.g. Python Developer, Full Stack, Data Analyst..."
                      className="block w-full rounded-2xl border border-slate-200 pl-10 pr-3.5 py-3 text-sm font-medium text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="md:col-span-4 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Location / Region
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      placeholder="e.g. Remote, India, Bangalore, Chicago"
                      className="block w-full rounded-2xl border border-slate-200 pl-10 pr-3.5 py-3 text-sm font-medium text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                    />
                  </div>
                </div>

                {/* Work Type */}
                <div className="md:col-span-3 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Employment Type
                  </label>
                  <select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    className="block w-full rounded-2xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                  >
                    <option value="ALL">All Types</option>
                    <option value="FULLTIME">Full-Time</option>
                    <option value="CONTRACTOR">Contractor / Freelance</option>
                    <option value="PARTTIME">Part-Time</option>
                    <option value="INTERN">Internship</option>
                  </select>
                </div>

              </div>

              {/* Quick Location Chips */}
              <div className="flex items-center flex-wrap gap-2 pt-1">
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Popular:
                </span>
                {locationPresets.map((loc) => {
                  const isSelected = searchLocation.toLowerCase() === loc.toLowerCase();
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setSearchLocation(loc)}
                      className={`text-xs px-3 py-1 rounded-full font-semibold transition ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-800'
                      }`}
                    >
                      {loc}
                    </button>
                  );
                })}
              </div>

              {/* Skills Filter Tag Input */}
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Target Skills & Tech-Stack Filter
                  </label>
                  {selectedResume && (
                    <button
                      type="button"
                      onClick={handleAutoFillFromResume}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-bold transition flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Sync Skills from Active Resume</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 p-2.5 border border-slate-200 bg-slate-50/50 rounded-2xl min-h-[46px] items-center focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition">
                  {searchSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-xl text-xs font-bold border border-indigo-100/80"
                    >
                      {skill}
                      <X
                        className="h-3.5 w-3.5 cursor-pointer text-indigo-400 hover:text-indigo-700 transition"
                        onClick={() => handleRemoveSearchSkill(index)}
                      />
                    </span>
                  ))}
                  <input
                    type="text"
                    value={skillTagInput}
                    onChange={(e) => setSkillTagInput(e.target.value)}
                    onKeyDown={handleAddSearchSkill}
                    placeholder="Type skill & press Enter (e.g. React, Python, FastAPI, Docker)"
                    className="flex-grow bg-transparent border-none outline-none text-slate-900 placeholder-slate-400 text-sm py-1 min-w-[220px]"
                  />
                </div>
              </div>

              {/* Search Button */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  Real-time live listings via JSearch API Engine
                </p>
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 disabled:opacity-50 transition duration-200"
                >
                  {searchLoading ? (
                    <>
                      <RotateCw className="h-4 w-4 animate-spin" />
                      <span>Searching Live Jobs...</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      <span>Search Live Jobs</span>
                    </>
                  )}
                </button>
              </div>

            </form>

            {/* Results Counter Banner */}
            {hasSearched && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-extrabold text-slate-900">
                    {liveJobs.length} Real-World Openings Found
                  </span>
                  {searchQueryUsed && (
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-bold border border-indigo-100">
                      Query: {searchQueryUsed}
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">
                  Showing top matched real-time postings
                </span>
              </div>
            )}

            {/* Jobs List */}
            {liveJobs.length > 0 ? (
              <div className="space-y-4">
                {liveJobs.map((job) => {
                  const isExpanded = expandedJobId === job.id;
                  const isMatching = matchingJobId === job.id;

                  return (
                    <div
                      key={job.id}
                      className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-7 shadow-sm hover:shadow-md hover:border-indigo-200 transition duration-200 space-y-4"
                    >
                      {/* Top Header: Logo, Title, Company, Location */}
                      <div className="flex items-start gap-4">
                        
                        {/* Company Logo or Avatar */}
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-100 to-indigo-50 border border-slate-200/80 flex-shrink-0 flex items-center justify-center overflow-hidden shadow-inner">
                          {job.company_logo ? (
                            <img
                              src={job.company_logo}
                              alt={job.company}
                              className="w-full h-full object-contain p-1.5"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="text-sm font-black text-indigo-700">
                              {getInitials(job.company)}
                            </span>
                          )}
                        </div>

                        {/* Title & Meta */}
                        <div className="flex-grow min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">
                              {job.title}
                            </h3>
                            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 shrink-0">
                              <Clock className="w-3.5 h-3.5" /> {job.posted_at}
                            </span>
                          </div>

                          <div className="flex items-center flex-wrap gap-2 mt-1">
                            <span className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition">
                              {job.company}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              {job.location}
                            </span>
                            {job.publisher && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="text-xs font-semibold text-slate-400">
                                  via {job.publisher}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                      </div>

                      {/* Pill Badges Row */}
                      <div className="flex flex-wrap gap-2">
                        {job.is_remote && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <Globe className="w-3.5 h-3.5 text-emerald-600" /> Remote Position
                          </span>
                        )}
                        {job.employment_type && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            <Briefcase className="w-3.5 h-3.5 text-blue-600" /> {job.employment_type}
                          </span>
                        )}
                        {job.salary && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            <DollarSign className="w-3.5 h-3.5 text-amber-600" /> {job.salary}
                          </span>
                        )}
                      </div>

                      {/* Description Preview & Accordion */}
                      {job.description && (
                        <div className="text-sm text-slate-600 leading-relaxed bg-slate-50/70 p-4 rounded-2xl border border-slate-100">
                          <p className={`whitespace-pre-line ${isExpanded ? '' : 'line-clamp-3'}`}>
                            {job.description}
                          </p>
                          {job.description.length > 220 && (
                            <button
                              type="button"
                              onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                              className="mt-2.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
                            >
                              {isExpanded ? (
                                <>
                                  <span>Collapse Details</span> <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  <span>View Full Job Specifications</span> <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Action CTA Buttons */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
                        
                        {/* Match with active resume */}
                        <button
                          type="button"
                          onClick={() => handleMatchLiveJob(job)}
                          disabled={isMatching || !selectedResume}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 hover:from-indigo-100 hover:to-violet-100 text-indigo-700 font-bold text-xs border border-indigo-200 shadow-sm disabled:opacity-50 transition"
                        >
                          {isMatching ? (
                            <>
                              <RotateCw className="w-4 h-4 animate-spin text-indigo-600" />
                              <span>Evaluating ATS Compatibility...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 text-indigo-600" />
                              <span>Match With My Resume</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>

                        {/* Apply External */}
                        {job.apply_link ? (
                          <a
                            href={job.apply_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition"
                          >
                            <span>Apply on {job.publisher || 'Company Site'}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Apply via company portal</span>
                        )}

                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              !searchLoading && hasSearched && (
                <div className="text-center py-16 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                  <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
                    <Briefcase className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">No Job Openings Found</h3>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1">
                    Try broadening your search keywords or switching location to "Remote" or "India".
                  </p>
                </div>
              )
            )}

          </div>
        )}

        {/* ═══ TAB 2: CUSTOM ATS FIT MATCHER ═══ */}
        {activeTab === 'custom' && (
          <form 
            onSubmit={handleRunCustomMatch} 
            className="bg-white border border-slate-200/90 shadow-xl shadow-slate-200/50 rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-extrabold text-slate-900">Custom Job Fit & ATS Matcher</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Paste a specific target Job Description or auto-generate specs with AI to evaluate match percentage against your resume.
              </p>
            </div>

            {/* Select resume */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                Select Source Resume
              </label>
              <select
                value={selectedResume}
                onChange={(e) => setSelectedResume(e.target.value)}
                required
                className="block w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:text-sm outline-none transition"
              >
                {resumes.length === 0 ? (
                  <option value="">-- No resumes available (Build one first) --</option>
                ) : (
                  resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Company + Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Target Job Title
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoGenerateJob}
                    disabled={aiGenerating || !jobTitle}
                    className="text-xs text-indigo-600 hover:text-indigo-800 disabled:opacity-40 font-bold transition flex items-center gap-1"
                  >
                    {aiGenerating ? (
                      <span>Generating Specs...</span>
                    ) : (
                      <span>✨ Auto-Generate Specs</span>
                    )}
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Python Backend Developer"
                  className="block w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:text-sm outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Company Name (Optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Google, Amazon, Startup"
                  className="block w-full rounded-2xl border border-slate-200 px-4 py-3 text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:text-sm outline-none transition"
                />
              </div>
            </div>

            {/* Job Description Textarea */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                Job Description Details (Optional)
              </label>
              <textarea
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste raw description here, or use the auto-generate button above..."
                className="block w-full rounded-2xl border border-slate-200 p-4 text-slate-900 bg-slate-50/50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:text-sm outline-none resize-none transition"
              />
            </div>

            {/* Skills Tag input */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                Target Tech-Stack / Skills Required
              </label>
              <div className="flex flex-wrap gap-2 p-3 border border-slate-200 bg-slate-50/50 rounded-2xl min-h-[46px] items-center focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition">
                {requiredSkills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-xl text-xs font-bold border border-indigo-100/80"
                  >
                    {skill}
                    <X
                      className="h-3.5 w-3.5 cursor-pointer text-indigo-400 hover:text-indigo-600 transition"
                      onClick={() => handleRemoveSkill(index)}
                    />
                  </span>
                ))}
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                  placeholder="Add skill tag & press Enter"
                  className="flex-grow bg-transparent border-none outline-none text-slate-900 placeholder-slate-400 text-sm py-1 min-w-[200px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={customLoading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 disabled:opacity-50 transition"
            >
              {customLoading ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin" />
                  <span>Calculating Match Fit...</span>
                </>
              ) : (
                <>
                  <span>Evaluate Job Match Compatibility</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

          </form>
        )}

      </div>

    </div>
  );
};
