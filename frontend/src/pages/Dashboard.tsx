import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { FileText, Briefcase, Mic, ArrowRight, CheckCircle2, UserCheck } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ resumes: 0, matches: 0, interviews: 0 });
  const [profileProgress, setProfileProgress] = useState(0);
  const [userName, setUserName] = useState('Professional');

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!session) return;
      const userId = session.user.id;

      try {
        // 1. Fetch counts
        const { count: resumesCount } = await supabase
          .from('resumes')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);

        const { count: matchesCount } = await supabase
          .from('job_matches')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);

        const { count: interviewsCount } = await supabase
          .from('interview_sessions')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId);

        setStats({
          resumes: resumesCount || 0,
          matches: matchesCount || 0,
          interviews: interviewsCount || 0,
        });

        // 2. Fetch profile data for completeness calculation
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (profile) {
          setUserName(profile.full_name || 'Professional');
          
          let score = 0;
          if (profile.full_name) score += 20;
          if (profile.headline) score += 20;
          if (profile.skills && profile.skills.length > 0) score += 20;
          if (profile.education && profile.education.length > 0) score += 20;
          if (profile.experience && profile.experience.length > 0) score += 20;
          setProfileProgress(score);
        }
      } catch (err) {
        console.error('Error fetching dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [session]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Welcome back, {userName}!
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            You have access to all AI tools. Check your ATS metrics, evaluate jobs compatibility, and prep interviews.
          </p>
        </div>
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-semibold px-4 py-2.5 text-sm transition"
        >
          <UserCheck className="h-4 w-4" />
          Update Profile
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Resumes */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Resumes Saved</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{stats.resumes}</h3>
          </div>
        </div>

        {/* Job Matches */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Compatible Matches</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{stats.matches}</h3>
          </div>
        </div>

        {/* Interviews */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Mic className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Interviews Done</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{stats.interviews}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Quick Actions Card */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Workspace Quick Actions</h2>
          <p className="text-sm text-slate-500">Access features instantly to start optimizing your profile details:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              onClick={() => navigate('/resume/new')}
              className="flex items-center justify-between gap-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold p-4 text-sm transition"
            >
              <span>Build New Resume</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/job-search')}
              className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold p-4 text-sm transition"
            >
              <span>Match Job Description</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/interview/new')}
              className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold p-4 text-sm transition"
            >
              <span>Launch Mock Interview</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('/results')}
              className="flex items-center justify-between gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold p-4 text-sm transition"
            >
              <span>View Performance charts</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Profile Progress Tracker */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Gateway Profile Completeness</h2>
            <p className="text-sm text-slate-500 mt-1">
              Ensure you have skills tags, job experience entries, and education items stored for accurate matching.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-slate-700">Completeness Ratio</span>
              <span className="text-indigo-600">{profileProgress}%</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-500 rounded-full"
                style={{ width: `${profileProgress}%` }}
              ></div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>Profile synchronized with Supabase Auth users account meta</span>
          </div>
        </div>
      </div>
    </div>
  );
};
