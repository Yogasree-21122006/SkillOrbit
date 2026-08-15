import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { FileText, Plus, Calendar, FileEdit, Trash2, RotateCw, FileUp } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { AlertBanner } from '../components/AlertBanner';
import apiClient from '../lib/apiClient';

export const ResumeList: React.FC = () => {
  const navigate = useNavigate();
  const { session } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [resumes, setResumes] = useState<any[]>([]);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchResumes = async () => {
    if (!session) return;
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', session.user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setResumes(data || []);
    } catch (err: any) {
      console.error(err);
      setAlert({ type: 'error', message: 'Failed to fetch saved resumes.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, [session]);

  const handleUploadResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !session) return;

    setUploading(true);
    setAlert(null);

    const formData = new FormData();
    formData.append('user_id', session.user.id);
    formData.append('file', file);

    try {
      const res = await apiClient.post('/api/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setAlert({ 
        type: 'success', 
        message: `Resume parsed and uploaded successfully! Calculated ATS Score: ${res.data.ats_score}%` 
      });
      fetchResumes();
    } catch (err: any) {
      setAlert({ 
        type: 'error', 
        message: err.response?.data?.detail || err.message || 'Failed to upload and parse resume file.' 
      });
    } finally {
      setUploading(false);
      if (e.target) e.target.value = ''; // Reset file input
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    setAlert(null);

    try {
      const { error } = await supabase
        .from('resumes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setAlert({ type: 'success', message: 'Resume document deleted successfully.' });
      fetchResumes();
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete resume.' });
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      <div className="flex flex-wrap items-center justify-between border-b border-slate-200 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Your Resumes</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and configure your saved custom resume designs.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Hidden File input for Uploads */}
          <input
            type="file"
            accept=".pdf,.txt"
            id="resume-upload-trigger"
            onChange={handleUploadResume}
            disabled={uploading}
            className="hidden"
          />
          <label
            htmlFor="resume-upload-trigger"
            className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-sm transition ${
              uploading ? 'opacity-50 pointer-events-none' : ''
            }`}
          >
            {uploading ? (
              <RotateCw className="h-4 w-4 animate-spin text-slate-500" />
            ) : (
              <FileUp className="h-4 w-4 text-slate-500" />
            )}
            <span>Upload Resume (PDF/TXT)</span>
          </label>

          <button
            onClick={() => navigate('/resume/templates')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            Build Manually
          </button>
        </div>
      </div>

      {alert && <AlertBanner type={alert.type} message={alert.message} />}

      {resumes.length === 0 ? (
        // Empty State
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-lg mx-auto shadow-sm space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <FileText className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">No resumes found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Start building your custom AI-reviewed resume to match specific job requirements.
            </p>
          </div>
          <button
            onClick={() => navigate('/resume/templates')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition"
          >
            <Plus className="h-4 w-4" />
            Build Your First Resume
          </button>
        </div>
      ) : (
        /* Resume List Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => (
            <div key={resume.id} className="bg-white border border-slate-200 shadow-sm hover:shadow-md rounded-2xl p-6 flex flex-col justify-between gap-4 transition duration-150">
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-slate-900 text-base line-clamp-1">{resume.title}</h3>
                  <span className="inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5 text-xxs font-semibold uppercase text-slate-500 capitalize">
                    {resume.template_used}
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Last modified: {new Date(resume.updated_at).toLocaleDateString()}</span>
                </div>
              </div>

              {resume.ats_score !== null && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2 flex items-center justify-between text-sm">
                  <span className="text-slate-600 font-semibold">ATS Review:</span>
                  <span className="text-indigo-600 font-black">{resume.ats_score}%</span>
                </div>
              )}

              <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => navigate(`/resume/edit/${resume.id}`)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 transition"
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(resume.id)}
                  className="inline-flex items-center justify-center rounded-xl border border-red-100 hover:bg-red-50 p-2 text-red-600 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
