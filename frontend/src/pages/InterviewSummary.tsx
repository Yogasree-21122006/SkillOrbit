import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { AlertBanner } from '../components/AlertBanner';
import { ScoreBadge } from '../components/ScoreBadge';
import { Award, ArrowRight, CornerDownRight, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';

export const InterviewSummary: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [qaPairs, setQaPairs] = useState<any[]>([]);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      if (!id) return;
      try {
        // 1. Fetch Session Info
        const { data: sessionData, error: sError } = await supabase
          .from('interview_sessions')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (sError) throw sError;
        if (!sessionData) throw new Error('Interview session record not found.');
        setSession(sessionData);

        // 2. Fetch Questions
        const { data: questions, error: qError } = await supabase
          .from('interview_questions')
          .select('*')
          .eq('session_id', id)
          .order('id', { ascending: true });

        if (qError) throw qError;

        // 3. Fetch Responses
        const { data: responses, error: rError } = await supabase
          .from('interview_responses')
          .select('*')
          .eq('session_id', id);

        if (rError) throw rError;

        // Map questions with responses
        const pairs = (questions || []).map(q => {
          const resp = (responses || []).find(r => r.question_id === q.id);
          return {
            questionText: q.question_text,
            questionType: q.question_type,
            userAnswer: resp?.user_answer || 'No answer submitted.',
            feedback: resp?.ai_feedback || 'No feedback calculated.',
            score: resp?.score || 0,
          };
        });

        setQaPairs(pairs);
      } catch (err: any) {
        setAlert({ type: 'error', message: err.message || 'Failed to retrieve summary scorecard.' });
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (alert || !session) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-4">
        {alert && <AlertBanner type={alert.type} message={alert.message} />}
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-indigo-600 font-semibold"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const overallScore = session.overall_score || 0;

  // Evaluation levels
  let evaluationTitle = 'Needs Improvement';
  let evaluationDesc = 'Focus on structuring answers using situation/task metrics and elaborating on domain technical details.';
  let evalColor = 'text-red-600 bg-red-50 border-red-100';

  if (overallScore >= 80) {
    evaluationTitle = 'Excellent Performance!';
    evaluationDesc = 'Strong domain expertise and structured delivery shown throughout. Ready for industry technical interviews.';
    evalColor = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  } else if (overallScore >= 60) {
    evaluationTitle = 'Good Competency';
    evaluationDesc = 'Demonstrated clear conceptual grasp, but has minor areas of missing skill keywords or vague project metrics.';
    evalColor = 'text-amber-700 bg-amber-50 border-amber-100';
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header Info */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Practice Session scorecard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Evaluation for: {session.job_role} ({session.domain})</p>
        </div>
      </div>

      {/* Main Score & Status card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Score box */}
        <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Award className="h-6 w-6" />
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Overall Performance</span>
          <h1 className="text-4xl font-black text-indigo-600 mt-1">{overallScore}%</h1>
        </div>

        {/* Level card */}
        <div className={`border rounded-2xl p-6 md:col-span-2 flex flex-col justify-center gap-2 ${evalColor}`}>
          <h3 className="font-extrabold text-lg flex items-center gap-2">
            {overallScore >= 80 ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            )}
            {evaluationTitle}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed">{evaluationDesc}</p>
        </div>
      </div>

      {/* Q&A breakdown cards */}
      <div className="space-y-6">
        <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">Response Breakdown</h2>
        
        {qaPairs.map((pair, index) => (
          <div key={index} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
            
            {/* Header info */}
            <div className="flex justify-between items-start gap-4">
              <h3 className="font-semibold text-slate-800 text-sm sm:text-base leading-relaxed">
                Q{index + 1}: {pair.questionText}
              </h3>
              <ScoreBadge score={pair.score} />
            </div>

            {/* Answer detail */}
            <div className="pl-4 border-l-2 border-slate-200 space-y-1">
              <span className="text-3xs uppercase font-bold text-slate-400 flex items-center gap-1">
                <CornerDownRight className="h-3 w-3" /> Candidate response
              </span>
              <p className="text-xs sm:text-sm text-slate-600 italic">
                "{pair.userAnswer}"
              </p>
            </div>

            {/* AI feedback detail */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
              <span className="text-3xs uppercase font-bold text-slate-400">AI Review Feedback</span>
              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {pair.feedback}
              </p>
            </div>

          </div>
        ))}
      </div>

      {/* Action footer */}
      <div className="flex gap-4 pt-4 border-t border-slate-100">
        <button
          onClick={() => navigate('/interview/new')}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition"
        >
          Try Another Session
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
        >
          Return to Dashboard
        </button>
      </div>

    </div>
  );
};
