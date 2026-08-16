import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { 
  BarChart3, 
  ArrowLeft, 
  Trophy, 
  Target, 
  Flame, 
  Calendar, 
  ExternalLink, 
  CheckCircle2, 
  Save, 
  RotateCw, 
  Sparkles, 
  Globe, 
  Github, 
  Linkedin, 
  Code, 
  Activity,
  Award,
  Link2,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';

interface SocialLinks {
  linkedin: string;
  github: string;
  leetcode: string;
  portfolio: string;
}

export const Results: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  // Data for charts
  const [matchData, setMatchData] = useState<any[]>([]);
  const [interviewData, setInterviewData] = useState<any[]>([]);
  const [dailyActivityData, setDailyActivityData] = useState<any[]>([]);

  // Performance Summary Stats
  const [avgMatchScore, setAvgMatchScore] = useState<number>(0);
  const [highestInterviewScore, setHighestInterviewScore] = useState<number>(0);
  const [totalSessions, setTotalSessions] = useState<number>(0);
  const [practiceStreak, setPracticeStreak] = useState<number>(1);

  // Social & Coding Profile Links
  const [links, setLinks] = useState<SocialLinks>({
    linkedin: '',
    github: '',
    leetcode: '',
    portfolio: ''
  });

  useEffect(() => {
    const fetchAnalyticsAndProfile = async () => {
      if (!session) return;
      const userId = session.user.id;

      try {
        // 1. Fetch Job Matches scores
        const { data: matches } = await supabase
          .from('job_matches')
          .select('id, match_score, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: true });

        const formattedMatches = (matches || []).map((m, idx) => ({
          name: `Match #${idx + 1}`,
          score: Math.round(Number(m.match_score) || 0),
          rawScore: Number(m.match_score),
          date: new Date(m.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        }));
        setMatchData(formattedMatches);

        if (formattedMatches.length > 0) {
          const total = formattedMatches.reduce((acc, curr) => acc + curr.score, 0);
          setAvgMatchScore(Math.round(total / formattedMatches.length));
        }

        // 2. Fetch Completed Interview Session scores
        const { data: interviews } = await supabase
          .from('interview_sessions')
          .select('id, job_role, domain, overall_score, created_at, status')
          .eq('user_id', userId)
          .eq('status', 'completed')
          .order('created_at', { ascending: true });

        let maxScore = 0;
        const formattedInterviews = (interviews || []).map((i, idx) => {
          const score = Math.round(Number(i.overall_score) || 0);
          if (score > maxScore) maxScore = score;
          return {
            name: `Session ${idx + 1}`,
            role: i.job_role || 'General',
            score: score,
            date: new Date(i.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          };
        });
        setInterviewData(formattedInterviews);
        setHighestInterviewScore(maxScore);
        setTotalSessions((interviews || []).length);

        // 3. Compute Past 7 Days Daily Activity (Attendance & Practice)
        const daysMap: Record<string, { sessions: number; matches: number; totalScore: number }> = {};
        const daysList = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = d.toLocaleDateString(undefined, { weekday: 'short' });
          daysMap[key] = { sessions: 0, matches: 0, totalScore: 0 };
          daysList.push(key);
        }

        (interviews || []).forEach((i) => {
          const key = new Date(i.created_at).toLocaleDateString(undefined, { weekday: 'short' });
          if (daysMap[key]) {
            daysMap[key].sessions += 1;
            daysMap[key].totalScore += Number(i.overall_score) || 0;
          }
        });

        (matches || []).forEach((m) => {
          const key = new Date(m.created_at).toLocaleDateString(undefined, { weekday: 'short' });
          if (daysMap[key]) {
            daysMap[key].matches += 1;
          }
        });

        const activityChart = daysList.map((day) => ({
          day: day,
          activities: daysMap[day].sessions + daysMap[day].matches,
          sessions: daysMap[day].sessions,
          matches: daysMap[day].matches,
        }));
        setDailyActivityData(activityChart);

        // Calculate Practice Streak
        let streak = 0;
        for (let i = activityChart.length - 1; i >= 0; i--) {
          if (activityChart[i].activities > 0) streak++;
          else if (streak > 0) break;
        }
        setPracticeStreak(Math.max(streak, (interviews || []).length > 0 ? 1 : 0));

        // 4. Fetch User Profile Social / Coding Links
        const localSaved = localStorage.getItem(`social_links_${userId}`);
        if (localSaved) {
          try {
            setLinks(JSON.parse(localSaved));
          } catch (e) {
            console.error(e);
          }
        }

        const { data: profileData } = await supabase
          .from('profiles')
          .select('projects')
          .eq('id', userId)
          .maybeSingle();

        if (profileData && profileData.projects) {
          const savedSocial = profileData.projects.find((p: any) => p && p.type === 'social_links');
          if (savedSocial && savedSocial.links) {
            setLinks(savedSocial.links);
          }
        }

      } catch (err) {
        console.error('Error fetching metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsAndProfile();
  }, [session]);

  // Helper to format URL
  const formatUrl = (input: string, domain: 'linkedin' | 'github' | 'leetcode' | 'portfolio'): string => {
    let trimmed = input.trim();
    if (!trimmed) return '';

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }

    if (domain === 'linkedin') {
      if (trimmed.includes('linkedin.com')) return `https://${trimmed}`;
      return `https://linkedin.com/in/${trimmed}`;
    }
    if (domain === 'github') {
      if (trimmed.includes('github.com')) return `https://${trimmed}`;
      return `https://github.com/${trimmed}`;
    }
    if (domain === 'leetcode') {
      if (trimmed.includes('leetcode.com')) return `https://${trimmed}`;
      return `https://leetcode.com/${trimmed}`;
    }
    if (domain === 'portfolio') {
      return `https://${trimmed}`;
    }

    return `https://${trimmed}`;
  };

  // Save Social & Coding Profile Links
  const handleSaveLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSaveLoading(true);
    setAlert(null);

    const formatted: SocialLinks = {
      linkedin: formatUrl(links.linkedin, 'linkedin'),
      github: formatUrl(links.github, 'github'),
      leetcode: formatUrl(links.leetcode, 'leetcode'),
      portfolio: formatUrl(links.portfolio, 'portfolio')
    };

    setLinks(formatted);

    try {
      // 1. Save to local storage for instant sync
      localStorage.setItem(`social_links_${session.user.id}`, JSON.stringify(formatted));

      // 2. Fetch existing projects and merge
      const { data: profile } = await supabase
        .from('profiles')
        .select('projects')
        .eq('id', session.user.id)
        .maybeSingle();

      const existingProjects = (profile?.projects || []).filter((p: any) => p && p.type !== 'social_links');
      const updatedProjects = [
        ...existingProjects,
        {
          type: 'social_links',
          links: formatted,
          updated_at: new Date().toISOString()
        }
      ];

      const { error } = await supabase
        .from('profiles')
        .update({ projects: updatedProjects })
        .eq('id', session.user.id);

      if (error) throw error;

      setAlert({ type: 'success', message: 'Professional links and coding profiles saved successfully!' });
      setTimeout(() => setAlert(null), 4000);
    } catch (err: any) {
      console.error(err);
      setAlert({ type: 'error', message: err.message || 'Failed to save profile links.' });
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const hasAnyLink = Boolean(links.linkedin || links.github || links.leetcode || links.portfolio);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      
      {/* ─── Hero Header ─── */}
      <div className="bg-gradient-to-b from-indigo-900 via-indigo-950 to-slate-900 text-white pt-10 pb-14 px-4 sm:px-6 lg:px-8 border-b border-indigo-800/40 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-24 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="mx-auto max-w-7xl relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md shadow-sm transition"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  Career Analytics & Performance
                </h1>
                <p className="text-xs sm:text-sm text-indigo-200/80 mt-0.5">
                  Track your mock interview progress, ATS match metrics, daily attendance streak, and connected coding profiles.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold text-indigo-200 self-start sm:self-auto">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Real-time Candidate Metrics</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Main Analytics Content ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-6 relative z-20 space-y-8">
        
        {alert && <AlertBanner type={alert.type} message={alert.message} />}

        {/* ═══ 1. KEY PERFORMANCE METRICS CARDS ═══ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Highest Mock Score */}
          <div className="bg-white border border-slate-200/90 shadow-sm hover:shadow-md rounded-2xl p-5 flex items-center gap-4 transition duration-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100/80 shrink-0">
              <Trophy className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Interview Score</p>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <h3 className="text-2xl font-black text-slate-900">{highestInterviewScore}</h3>
                <span className="text-xs text-slate-400 font-bold">/ 100</span>
              </div>
            </div>
          </div>

          {/* Average Match Score */}
          <div className="bg-white border border-slate-200/90 shadow-sm hover:shadow-md rounded-2xl p-5 flex items-center gap-4 transition duration-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100/80 shrink-0">
              <Target className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average ATS Match</p>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <h3 className="text-2xl font-black text-slate-900">{avgMatchScore}%</h3>
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-0.5">
                  <TrendingUp className="w-3 h-3" /> Fit
                </span>
              </div>
            </div>
          </div>

          {/* Total Mock Sessions */}
          <div className="bg-white border border-slate-200/90 shadow-sm hover:shadow-md rounded-2xl p-5 flex items-center gap-4 transition duration-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100/80 shrink-0">
              <Award className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sessions Attended</p>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <h3 className="text-2xl font-black text-slate-900">{totalSessions}</h3>
                <span className="text-xs text-slate-400 font-medium">Completed</span>
              </div>
            </div>
          </div>

          {/* Daily Attendance Streak */}
          <div className="bg-white border border-slate-200/90 shadow-sm hover:shadow-md rounded-2xl p-5 flex items-center gap-4 transition duration-200">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-100/80 shrink-0">
              <Flame className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Practice Streak</p>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <h3 className="text-2xl font-black text-slate-900">{practiceStreak}</h3>
                <span className="text-xs text-rose-600 font-bold">Days Active</span>
              </div>
            </div>
          </div>

        </div>

        {/* ═══ 2. INTERACTIVE PERFORMANCE CHARTS ═══ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Chart 1: Mock Interview Trends (Area / Line Chart) */}
          <div className="bg-white border border-slate-200/90 shadow-sm rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Mock Interview Score Trends</h2>
                  <p className="text-xs text-slate-500">Chronological score breakdown across your practice interviews</p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                0 - 100 Scale
              </span>
            </div>

            {interviewData.length === 0 ? (
              <div className="h-72 flex flex-col items-center justify-center text-slate-400 text-center gap-2 bg-slate-50/50 rounded-2xl">
                <BarChart3 className="h-10 w-10 text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">No mock interviews completed yet</p>
                <p className="text-xs text-slate-400 max-w-xs">Take a mock interview to visualize your score progression here!</p>
                <button
                  onClick={() => navigate('/interview/new')}
                  className="mt-2 text-xs font-bold bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-500 transition shadow-sm"
                >
                  Start First Mock Interview
                </button>
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={interviewData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="interviewGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)'
                      }}
                      formatter={(val: any) => [`${val} / 100`, 'Score']}
                      labelFormatter={(label: any) => `Interview ${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#10b981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#interviewGrad)"
                      activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Chart 2: Job Matching Compatibility History */}
          <div className="bg-white border border-slate-200/90 shadow-sm rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Job Matching Performance</h2>
                  <p className="text-xs text-slate-500">Compatibility scores calculated for your target job descriptions</p>
                </div>
              </div>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100">
                ATS Metric
              </span>
            </div>

            {matchData.length === 0 ? (
              <div className="h-72 flex flex-col items-center justify-center text-slate-400 text-center gap-2 bg-slate-50/50 rounded-2xl">
                <Target className="h-10 w-10 text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">No job matches run yet</p>
                <p className="text-xs text-slate-400 max-w-xs">Run a job search and evaluate your resume match to see your score graph!</p>
                <button
                  onClick={() => navigate('/job-search')}
                  className="mt-2 text-xs font-bold bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-500 transition shadow-sm"
                >
                  Search Jobs & Match
                </button>
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={matchData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)'
                      }}
                      formatter={(val: any) => [`${val}%`, 'ATS Match Score']}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#6366f1"
                      strokeWidth={3}
                      activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }}
                      dot={{ strokeWidth: 2, r: 4, stroke: '#4f46e5', fill: '#fff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

        </div>

        {/* ═══ 3. DAILY PRACTICE ATTENDANCE & ACTIVITY CHART ═══ */}
        <div className="bg-white border border-slate-200/90 shadow-sm rounded-3xl p-6 sm:p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Daily Attendance & Practice Activity</h2>
                <p className="text-xs text-slate-500">Weekly activity tracker showing your daily mock interviews & job matching sessions</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl">
                <Flame className="w-4 h-4 text-rose-500" />
                Current Streak: <span className="text-indigo-600 font-extrabold">{practiceStreak} Days</span>
              </span>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${val} actions completed`, 'Daily Practice']}
                />
                <Bar dataKey="activities" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ═══ 4. PROFESSIONAL & CODING PROFILES (LINKEDIN, GITHUB, LEETCODE, PORTFOLIO) ═══ */}
        <div className="bg-white border border-slate-200/90 shadow-sm rounded-3xl p-6 sm:p-8 space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <Link2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Professional Links & Coding Profiles</h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Connect your LinkedIn, GitHub, LeetCode, and Portfolio. They will appear as live clickable cards below!
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Auto-synced with profile
            </span>
          </div>

          {/* Form to enter/update profile links */}
          <form onSubmit={handleSaveLinks} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              
              {/* LinkedIn */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Linkedin className="w-4 h-4 text-[#0A66C2]" /> LinkedIn Profile URL / ID
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={links.linkedin}
                    onChange={(e) => setLinks({ ...links, linkedin: e.target.value })}
                    placeholder="e.g. linkedin.com/in/username or username"
                    className="block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                  />
                </div>
              </div>

              {/* GitHub */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Github className="w-4 h-4 text-slate-900" /> GitHub Profile URL / Username
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={links.github}
                    onChange={(e) => setLinks({ ...links, github: e.target.value })}
                    placeholder="e.g. github.com/username or username"
                    className="block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                  />
                </div>
              </div>

              {/* LeetCode */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Code className="w-4 h-4 text-[#FFA116]" /> LeetCode Profile URL / ID
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={links.leetcode}
                    onChange={(e) => setLinks({ ...links, leetcode: e.target.value })}
                    placeholder="e.g. leetcode.com/username or username"
                    className="block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                  />
                </div>
              </div>

              {/* Portfolio / Personal Website */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-emerald-600" /> Portfolio / Website URL
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={links.portfolio}
                    onChange={(e) => setLinks({ ...links, portfolio: e.target.value })}
                    placeholder="e.g. myportfolio.dev or yoursite.com"
                    className="block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-900 bg-slate-50/50 placeholder-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                  />
                </div>
              </div>

            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saveLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-7 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 disabled:opacity-50 transition"
              >
                {saveLoading ? (
                  <>
                    <RotateCw className="h-4 w-4 animate-spin" />
                    <span>Saving Links...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Professional Links</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* ═══ LIVE CONNECTED PROFILES SHOWCASE (Interactive Cards) ═══ */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Live Connected Profiles (Click to Visit)
              </h3>
              <span className="text-xs text-slate-400">
                Clicking opens official profile in a new tab
              </span>
            </div>

            {hasAnyLink ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* LinkedIn Card */}
                {links.linkedin ? (
                  <a
                    href={formatUrl(links.linkedin, 'linkedin')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-gradient-to-br from-[#0A66C2]/10 to-[#0A66C2]/5 border border-[#0A66C2]/30 hover:border-[#0A66C2] rounded-2xl p-4.5 flex flex-col justify-between gap-4 transition duration-200 hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-[#0A66C2] text-white flex items-center justify-center shadow-sm">
                          <Linkedin className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#0A66C2] transition">LinkedIn</h4>
                          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Connected
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#0A66C2] transition" />
                    </div>
                    <div className="text-xs text-slate-500 truncate font-mono bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200/60">
                      {links.linkedin}
                    </div>
                  </a>
                ) : (
                  <div className="border border-dashed border-slate-200 rounded-2xl p-4.5 flex flex-col items-center justify-center text-center gap-1.5 bg-slate-50/40">
                    <Linkedin className="w-6 h-6 text-slate-300" />
                    <p className="text-xs font-semibold text-slate-400">LinkedIn Not Added</p>
                  </div>
                )}

                {/* GitHub Card */}
                {links.github ? (
                  <a
                    href={formatUrl(links.github, 'github')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-gradient-to-br from-slate-900/10 to-slate-900/5 border border-slate-300 hover:border-slate-800 rounded-2xl p-4.5 flex flex-col justify-between gap-4 transition duration-200 hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
                          <Github className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 group-hover:text-slate-950 transition">GitHub</h4>
                          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Connected
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition" />
                    </div>
                    <div className="text-xs text-slate-500 truncate font-mono bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200/60">
                      {links.github}
                    </div>
                  </a>
                ) : (
                  <div className="border border-dashed border-slate-200 rounded-2xl p-4.5 flex flex-col items-center justify-center text-center gap-1.5 bg-slate-50/40">
                    <Github className="w-6 h-6 text-slate-300" />
                    <p className="text-xs font-semibold text-slate-400">GitHub Not Added</p>
                  </div>
                )}

                {/* LeetCode Card */}
                {links.leetcode ? (
                  <a
                    href={formatUrl(links.leetcode, 'leetcode')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-gradient-to-br from-[#FFA116]/10 to-[#FFA116]/5 border border-[#FFA116]/30 hover:border-[#FFA116] rounded-2xl p-4.5 flex flex-col justify-between gap-4 transition duration-200 hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-[#FFA116] text-white flex items-center justify-center shadow-sm">
                          <Code className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#FFA116] transition">LeetCode</h4>
                          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Connected
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#FFA116] transition" />
                    </div>
                    <div className="text-xs text-slate-500 truncate font-mono bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200/60">
                      {links.leetcode}
                    </div>
                  </a>
                ) : (
                  <div className="border border-dashed border-slate-200 rounded-2xl p-4.5 flex flex-col items-center justify-center text-center gap-1.5 bg-slate-50/40">
                    <Code className="w-6 h-6 text-slate-300" />
                    <p className="text-xs font-semibold text-slate-400">LeetCode Not Added</p>
                  </div>
                )}

                {/* Portfolio / Website Card */}
                {links.portfolio ? (
                  <a
                    href={formatUrl(links.portfolio, 'portfolio')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-300 hover:border-emerald-600 rounded-2xl p-4.5 flex flex-col justify-between gap-4 transition duration-200 hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                          <Globe className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition">Portfolio</h4>
                          <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Live
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition" />
                    </div>
                    <div className="text-xs text-slate-500 truncate font-mono bg-white/70 px-2.5 py-1.5 rounded-lg border border-slate-200/60">
                      {links.portfolio}
                    </div>
                  </a>
                ) : (
                  <div className="border border-dashed border-slate-200 rounded-2xl p-4.5 flex flex-col items-center justify-center text-center gap-1.5 bg-slate-50/40">
                    <Globe className="w-6 h-6 text-slate-300" />
                    <p className="text-xs font-semibold text-slate-400">Portfolio Not Added</p>
                  </div>
                )}

              </div>
            ) : (
              <div className="p-6 text-center bg-slate-50/60 border border-slate-200 rounded-2xl">
                <p className="text-xs font-medium text-slate-500">
                  Enter your profile links above and click <strong>"Save Professional Links"</strong> to activate your interactive profile badges!
                </p>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
