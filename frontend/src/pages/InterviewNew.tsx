import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { Mic, Play, RotateCw } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import apiClient from '../lib/apiClient';

export const InterviewNew: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { session } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState('');
  
  const [jobRole, setJobRole] = useState('');
  const [domain, setDomain] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    const domainParam = searchParams.get('domain');
    const companyParam = searchParams.get('company');

    if (roleParam) setJobRole(roleParam);
    if (domainParam) setDomain(domainParam);
    if (companyParam) setTargetCompany(companyParam);
  }, [searchParams]);

  useEffect(() => {
    const loadResumes = async () => {
      if (!session) return;
      try {
        const { data, error } = await supabase
          .from('resumes')
          .select('id, title')
          .eq('user_id', session.user.id)
          .order('updated_at', { ascending: false });

        if (error) throw error;
        setResumes(data || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadResumes();
  }, [session]);

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    
    setAlert(null);
    setLoading(true);

    try {
      const res = await apiClient.post('/api/interview/start', {
        user_id: session.user.id,
        resume_id: selectedResume || null,
        job_role: jobRole,
        domain: domain,
        target_company: targetCompany || null
      });

      const sessionId = res.data.session_id;
      
      // Redirect to the active interview session page
      navigate(`/interview/session/${sessionId}`);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to start interview session.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Mock Interview Preparation</h1>
        <p className="text-sm text-slate-500 mt-1">Configure your mock session parameters to customize questions.</p>
      </div>

      {alert && <AlertBanner type={alert.type} message={alert.message} />}

      <form onSubmit={handleStartInterview} className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 sm:p-8 space-y-6">
        
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 shadow-sm mb-2">
          <Mic className="h-6 w-6" />
        </div>

        <p className="text-sm text-slate-500 leading-relaxed">
          AI Career Gateway creates simulated technical, behavioral, and HR questions based on your profile inputs. You will answer each question textually and receive granular feedback and scoring recommendations.
        </p>

        {/* Pick Resume Context */}
        <div className="space-y-1">
          <label className="block text-sm font-semibold text-slate-700">Resume Context (Optional)</label>
          <select
            value={selectedResume}
            onChange={(e) => setSelectedResume(e.target.value)}
            className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white focus:border-indigo-500 sm:text-sm outline-none"
          >
            <option value="">-- No resume context (Generic role questions) --</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
          <p className="text-3xs text-slate-400 mt-0.5">Selecting a resume forces the AI to tailor questions specific to your listed skills and history.</p>
        </div>

        {/* Job details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Target Job Role</label>
            <input
              type="text"
              required
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="e.g. Frontend Engineer"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-slate-950 bg-white placeholder-slate-400 focus:border-indigo-500 sm:text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Domain / Industry</label>
            <input
              type="text"
              required
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. SaaS, Finance"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-slate-950 bg-white placeholder-slate-400 focus:border-indigo-500 sm:text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Target Company</label>
            <input
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              placeholder="e.g. Google, Amazon"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2 text-slate-950 bg-white placeholder-slate-400 focus:border-indigo-500 sm:text-sm outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 disabled:opacity-50 transition"
        >
          {loading ? (
            <>
              <RotateCw className="h-4 w-4 animate-spin" />
              Preparing Questions...
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              Launch Mock Interview Session
            </>
          )}
        </button>

      </form>
    </div>
  );
};
