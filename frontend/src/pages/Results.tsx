import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3, LineChart as LineIcon, Calendar, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Results: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  
  const [matchData, setMatchData] = useState<any[]>([]);
  const [interviewData, setInterviewData] = useState<any[]>([]);

  useEffect(() => {
    const fetchChartData = async () => {
      if (!session) return;
      const userId = session.user.id;

      try {
        // 1. Fetch Job Matches scores
        const { data: matches } = await supabase
          .from('job_matches')
          .select('match_score, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: true });

        const formattedMatches = (matches || []).map((m, idx) => ({
          name: `Match ${idx + 1}`,
          score: Number(m.match_score),
          date: new Date(m.created_at).toLocaleDateString(),
        }));
        setMatchData(formattedMatches);

        // 2. Fetch Completed Interview Session scores
        const { data: interviews } = await supabase
          .from('interview_sessions')
          .select('overall_score, created_at')
          .eq('user_id', userId)
          .eq('status', 'completed')
          .order('created_at', { ascending: true });

        const formattedInterviews = (interviews || []).map((i, idx) => ({
          name: `Session ${idx + 1}`,
          score: Number(i.overall_score),
          date: new Date(i.created_at).toLocaleDateString(),
        }));
        setInterviewData(formattedInterviews);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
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
      
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Career Metrics & History</h1>
          <p className="text-sm text-slate-500 mt-0.5">Visualize your technical compatibilities and mock scores trends over time.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Job Matches Chart Card */}
        <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <LineIcon className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Job Matching Performance</h2>
          </div>

          {matchData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-center gap-2">
              <BarChart3 className="h-10 w-10 text-slate-300" />
              <p className="text-sm">No job matches run yet.</p>
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={matchData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#2563eb"
                    strokeWidth={3}
                    activeDot={{ r: 6 }}
                    dot={{ strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Mock Interview Chart Card */}
        <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Mock Interview Trends</h2>
          </div>

          {interviewData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-center gap-2">
              <BarChart3 className="h-10 w-10 text-slate-300" />
              <p className="text-sm">No completed interview sessions yet.</p>
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={interviewData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" fill="#10b981" radius={[8, 8, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
