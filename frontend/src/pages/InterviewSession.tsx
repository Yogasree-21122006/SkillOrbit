import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { QuestionCard } from '../components/QuestionCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { AlertBanner } from '../components/AlertBanner';
import { RotateCw, ArrowRight, Award } from 'lucide-react';
import apiClient from '../lib/apiClient';

export const InterviewSession: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  
  // Active question state
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [answeredCount, setAnsweredCount] = useState(0);

  // Form submission state
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Inline AI Feedback state after answering
  const [aiFeedback, setAiFeedback] = useState<{ score: number; feedbackText: string } | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);

  const fetchSessionDetails = async () => {
    if (!id) return;
    try {
      // 1. Fetch Session Info
      const { data: sessionData, error: sessionError } = await supabase
        .from('interview_sessions')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (sessionError) throw sessionError;
      if (!sessionData) throw new Error('Interview session not found.');
      setSessionInfo(sessionData);

      // 2. Fetch all questions for this session
      const { data: questions, error: qError } = await supabase
        .from('interview_questions')
        .select('*')
        .eq('session_id', id)
        .order('id', { ascending: true });

      if (qError) throw qError;
      setTotalQuestions(questions?.length || 5);

      // 3. Fetch already answered responses to see our current progress
      const { data: responses, error: rError } = await supabase
        .from('interview_responses')
        .select('question_id')
        .eq('session_id', id);

      if (rError) throw rError;
      
      const answeredIds = new Set((responses || []).map(r => r.question_id));
      setAnsweredCount(answeredIds.size);

      // Find the first unanswered question
      const nextUnanswered = (questions || []).find(q => !answeredIds.has(q.id));
      
      if (nextUnanswered) {
        setCurrentQuestion(nextUnanswered);
      } else {
        // All answered already, redirect to summary
        navigate(`/interview/session/${id}/summary`);
      }
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to fetch session progress.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessionDetails();
  }, [id]);

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !currentQuestion || !answer.trim()) return;

    setAlert(null);
    setSubmitting(true);

    try {
      const res = await apiClient.post('/api/interview/answer', {
        session_id: id,
        question_id: currentQuestion.id,
        user_answer: answer,
      });

      // Populate AI Feedback details
      setAiFeedback({
        score: res.data.score || 0,
        feedbackText: res.data.feedback || '',
      });

      if (res.data.completed) {
        setIsCompleted(true);
      }
      
      setAnsweredCount(prev => prev + 1);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit response details.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setAiFeedback(null);
    setAnswer('');
    
    if (isCompleted) {
      navigate(`/interview/session/${id}/summary`);
    } else {
      // Reload session details to grab the next unanswered question
      setLoading(true);
      fetchSessionDetails();
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (alert || !currentQuestion) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-4">
        {alert && <AlertBanner type={alert.type} message={alert.message} />}
        <button
          onClick={() => navigate('/interview/new')}
          className="inline-flex items-center gap-1.5 text-indigo-600 font-semibold"
        >
          Back to Setup
        </button>
      </div>
    );
  }

  // Calculate progress ratio
  const progressPct = Math.round((answeredCount / totalQuestions) * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {/* Progress Bar Header */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <span>Practice session: {sessionInfo?.job_role}</span>
          <span>Question {answeredCount + (aiFeedback ? 0 : 1)} of {totalQuestions}</span>
        </div>
        
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          ></div>
        </div>
      </div>

      {alert && <AlertBanner type={(alert as { type: 'success' | 'error'; message: string }).type} message={(alert as { type: 'success' | 'error'; message: string }).message} />}

      {/* Dynamic Question layout Card */}
      <QuestionCard
        questionText={currentQuestion.question_text}
        questionType={currentQuestion.question_type}
        index={answeredCount - (aiFeedback ? 1 : 0)}
      />

      {/* Answer Form Panel */}
      <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 space-y-4">
        <form onSubmit={handleSubmitAnswer} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Your Response Answer</label>
            <textarea
              required
              rows={5}
              disabled={submitting || aiFeedback !== null}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Structure your answer clearly. Try to provide context, details, and metrics if applicable..."
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white placeholder-slate-400 focus:border-indigo-500 sm:text-sm outline-none resize-none disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>

          {/* Submit answer button trigger */}
          {aiFeedback === null && (
            <button
              type="submit"
              disabled={submitting || !answer.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 disabled:opacity-50 transition"
            >
              {submitting ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin" />
                  Analyzing response details...
                </>
              ) : (
                <>
                  <span>Submit Answer</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </form>

        {/* AI Score Feedback block (revealed after response API call returns) */}
        {aiFeedback && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between bg-indigo-50/50 border border-indigo-100 rounded-xl px-4 py-3">
              <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                <Award className="h-5 w-5 text-indigo-600" />
                Response Evaluation Score
              </span>
              <span className="text-lg font-black text-indigo-600">{aiFeedback.score}%</span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Interviewer AI Critique</h4>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {aiFeedback.feedbackText}
              </p>
            </div>

            <button
              onClick={handleNextQuestion}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition"
            >
              <span>{isCompleted ? 'View Interview Summary' : 'Proceed to Next Question'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
