import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { Briefcase, ArrowRight, RotateCw, X } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import apiClient from '../lib/apiClient';

export const JobSearch: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState('');
  
  // Job fields
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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

  // Auto-fill skills tags matching selected resume content
  useEffect(() => {
    if (selectedResume && resumes.length > 0) {
      const selected = resumes.find(r => r.id === selectedResume);
      if (selected && selected.content && selected.content.skills) {
        setRequiredSkills(selected.content.skills);
      }
    }
  }, [selectedResume, resumes]);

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

  const handleRunMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (!selectedResume) {
      setAlert({ type: 'error', message: 'Please create and select a resume before matching.' });
      return;
    }

    setAlert(null);
    setLoading(true);

    const finalCompany = company.trim() || 'Tech Corporation';
    const finalDescription = description.trim() || `Opportunity details for a ${jobTitle} specialist.`;

    try {
      // 1. Insert Job Description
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

      // 2. Call backend Match endpoint
      await apiClient.post('/api/match', {
        resume_id: selectedResume,
        job_description_id: jobData.id,
      });

      // 3. Query the generated match record from Supabase to grab the match ID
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

      // Redirect to detailed match dashboard
      navigate(`/job-match/${matchData.id}`);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Job match analysis failed.' });
    } finally {
      setLoading(false);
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Job Matcher</h1>
        <p className="text-sm text-slate-500 mt-1">Run semantic matching metrics and identify tech-stack competency gaps.</p>
      </div>

      {alert && <AlertBanner type={alert.type} message={alert.message} />}

      <form onSubmit={handleRunMatch} className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 sm:p-8 space-y-6">
        
        {/* Select resume */}
        <div className="space-y-1">
          <label className="block text-sm font-semibold text-slate-700">Select Source Resume</label>
          <select
            value={selectedResume}
            onChange={(e) => setSelectedResume(e.target.value)}
            required
            className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white focus:border-indigo-500 sm:text-sm outline-none"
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
              <label className="block text-sm font-semibold text-slate-700">Target Job Title</label>
              <button
                type="button"
                onClick={handleAutoGenerateJob}
                disabled={aiGenerating || !jobTitle}
                className="text-xs text-indigo-600 hover:text-indigo-800 disabled:opacity-40 font-bold transition flex items-center gap-1"
              >
                {aiGenerating ? (
                  <span>Generating Specs...</span>
                ) : (
                  <span>✨ Auto-Generate Job Specs</span>
                )}
              </button>
            </div>
            <input
              type="text"
              required
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Python Developer"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-955 bg-white placeholder-slate-400 focus:border-indigo-500 sm:text-sm outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">Company Name (Optional)</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Google"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-955 bg-white placeholder-slate-400 focus:border-indigo-500 sm:text-sm outline-none"
            />
          </div>
        </div>

        {/* Job Description Textarea */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700">Job Description details (Optional)</label>
          <textarea
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Paste raw descriptions here, or use the auto-generate button above..."
            className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-955 bg-white focus:border-indigo-500 sm:text-sm outline-none resize-none"
          />
        </div>

        {/* Skills Tag input */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Target Tech-Stack / Skills required</label>
          <div className="flex flex-wrap gap-2 p-2 border border-slate-300 bg-white rounded-xl min-h-[42px] items-center">
            {requiredSkills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md text-xs font-semibold"
              >
                {skill}
                <X
                  className="h-3 w-3 cursor-pointer text-indigo-400 hover:text-indigo-600"
                  onClick={() => handleRemoveSkill(index)}
                />
              </span>
            ))}
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleAddSkill}
              placeholder="Add skill tag"
              className="flex-grow bg-transparent border-none outline-none text-slate-900 placeholder-slate-400 text-sm py-0.5"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 disabled:opacity-50 transition"
        >
          {loading ? (
            <>
              <RotateCw className="h-4 w-4 animate-spin" />
              Calculating Fit...
            </>
          ) : (
            <>
              <span>Evaluate Job Match compatibility</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

      </form>
    </div>
  );
};
