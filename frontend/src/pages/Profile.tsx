import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { Save, X, RotateCw, Camera, Trash2 } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { AlertBanner } from '../components/AlertBanner';

export const Profile: React.FC = () => {
  const { session, refreshProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  // Education/Experience structures
  const [eduDegree, setEduDegree] = useState('');
  const [eduSchool, setEduSchool] = useState('');
  const [expTitle, setExpTitle] = useState('');
  const [expDetails, setExpDetails] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!session) return;
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setFullName(data.full_name || '');
          setEmail(data.email || session.user.email || '');
          setPhone(data.phone || '');
          setHeadline(data.headline || '');
          setLocation(data.location || '');
          setAvatarUrl(data.avatar_url || null);
          setSkills(data.skills || []);

          if (data.education && data.education.length > 0) {
            setEduDegree(data.education[0].degree || '');
            setEduSchool(data.education[0].school || '');
          }

          if (data.experience && data.experience.length > 0) {
            setExpTitle(data.experience[0].title || '');
            setExpDetails(data.experience[0].details || '');
          }
        }
      } catch (err: any) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [session]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAlert({ type: 'error', message: 'Please upload an image file (PNG, JPG, JPEG, WEBP).' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 300;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setAvatarUrl(compressedDataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setAvatarUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    setAlert(null);
    setSaveLoading(true);

    const education = eduDegree || eduSchool ? [{ degree: eduDegree, school: eduSchool }] : [];
    const experience = expTitle || expDetails ? [{ title: expTitle, details: expDetails }] : [];

    const payload = {
      id: session.user.id,
      full_name: fullName,
      email: email,
      phone,
      headline,
      location,
      avatar_url: avatarUrl,
      skills,
      education,
      experience,
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(payload);

      if (error) throw error;

      await refreshProfile();
      setAlert({ type: 'success', message: 'Professional Profile updated successfully!' });
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to update profile.' });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = skillInput.trim().replace(/,/g, '');
      if (val && !skills.includes(val)) {
        setSkills([...skills, val]);
      }
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (index: number) => {
    const updated = [...skills];
    updated.splice(index, 1);
    setSkills(updated);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const initial = (fullName || email || 'U').substring(0, 2).toUpperCase();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      
      {alert && <AlertBanner type={alert.type} message={alert.message} />}

      <form onSubmit={handleSave} className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 sm:p-8 space-y-8">
        
        {/* Header Title */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Professional Profile</h1>
            <p className="text-sm text-slate-500 mt-1">Configure global details used during resume creation and mock interviews.</p>
          </div>
          <button
            type="submit"
            disabled={saveLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 disabled:opacity-50 transition"
          >
            {saveLoading ? <RotateCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
        </div>

        {/* Profile Avatar Section */}
        <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
          <div className="relative group">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Profile Avatar"
                className="h-24 w-24 rounded-full object-cover border-2 border-indigo-500 shadow-md"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white text-2xl font-black shadow-md">
                {initial}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg transition"
              title="Change Photo"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <h3 className="text-base font-bold text-slate-900">Profile Photo</h3>
            <p className="text-xs text-slate-500 max-w-md">
              Upload your photo to personalize your profile and display it across the platform. (JPG, PNG, WEBP recommended)
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-3 pt-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold shadow-sm transition"
              >
                <Camera className="h-3.5 w-3.5" />
                Upload Photo
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 text-xs font-semibold transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Basic Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Email Address (Read-only)</label>
            <input
              type="email"
              disabled
              value={email}
              className="block w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-slate-400 bg-slate-50 sm:text-sm cursor-not-allowed outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1234567890"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm outline-none"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="block text-sm font-semibold text-slate-700">Professional Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Senior Software Engineer | React, Node.js, Python Developer"
              className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:text-sm outline-none"
            />
          </div>
        </div>

        {/* Dynamic Skills Tags Input */}
        <div className="space-y-2 border-t border-slate-100 pt-6">
          <label className="block text-sm font-semibold text-slate-700">Global Core Skills</label>
          <div className="flex flex-wrap gap-2 p-2.5 border border-slate-300 bg-white rounded-xl min-h-[46px] items-center focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
            {skills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg text-xs font-semibold"
              >
                {skill}
                <X
                  className="h-3.5 w-3.5 cursor-pointer text-indigo-400 hover:text-indigo-600"
                  onClick={() => handleRemoveSkill(index)}
                />
              </span>
            ))}
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleAddSkill}
              placeholder="Add skill and press Enter"
              className="flex-grow bg-transparent border-none outline-none text-slate-900 placeholder-slate-400 text-sm py-0.5"
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">Type in a skill (e.g. JavaScript, SQL) and press Enter to save.</p>
        </div>

        {/* Education & Experience Blocks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-slate-100 pt-6">
          
          {/* Education Details */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Academic Credentials</h3>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Degree</label>
                <input
                  type="text"
                  value={eduDegree}
                  onChange={(e) => setEduDegree(e.target.value)}
                  placeholder="e.g. B.S. Computer Science"
                  className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white sm:text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">School / University</label>
                <input
                  type="text"
                  value={eduSchool}
                  onChange={(e) => setEduSchool(e.target.value)}
                  placeholder="e.g. Stanford University"
                  className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white sm:text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Job Experience Details */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Latest Job Experience</h3>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Title</label>
                <input
                  type="text"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g. Software Engineer Intern"
                  className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white sm:text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase">Details</label>
                <textarea
                  value={expDetails}
                  onChange={(e) => setExpDetails(e.target.value)}
                  rows={2}
                  placeholder="e.g. Built responsive dashboards using Tailwind and React; optimised Postgres DB indices."
                  className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-slate-950 bg-white sm:text-sm outline-none focus:border-indigo-500 resize-none"
                />
              </div>
            </div>
          </div>

        </div>

      </form>
    </div>
  );
};
