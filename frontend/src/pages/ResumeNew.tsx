import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { 
  Save, Sparkles, FileDown, RotateCw, X, 
  Layout as LayoutIcon, User, Award, Briefcase, BookOpen, Folder, 
  FileText, CheckCircle2, ChevronRight, Layers
} from 'lucide-react';
import { ResumePreview } from '../components/ResumePreview';
import { AlertBanner } from '../components/AlertBanner';
import apiClient from '../lib/apiClient';

export const ResumeNew: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const { session } = useAuth();

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Active Canva Edit Tab
  const [activeTab, setActiveTab] = useState<'layouts' | 'contact' | 'skills' | 'experience' | 'internships' | 'education' | 'projects' | 'certificates' | 'achievements' | 'custom'>('layouts');

  // Resume state
  const [title, setTitle] = useState('My Professional Resume');
  const [template, setTemplate] = useState('classic');
  const [pageFormat, setPageFormat] = useState<'1-page' | '2-page'>(
    searchParams.get('pages') === '2' ? '2-page' : '1-page'
  );
  const [activePage, setActivePage] = useState<1 | 2 | 'both'>(1);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  
  const [eduText, setEduText] = useState('');
  const [expText, setExpText] = useState('');
  const [projText, setProjText] = useState('');
  
  // New section states
  const [internshipsText, setInternshipsText] = useState('');
  const [certsText, setCertsText] = useState('');
  const [achievementsText, setAchievementsText] = useState('');
  const [customHeading, setCustomHeading] = useState('Other Details');
  const [customContent, setCustomContent] = useState('');
  const [avatarBase64, setAvatarBase64] = useState('');

  // Save Modal state
  const [showSaveModal, setShowSaveModal] = useState(false);

  // ATS feedback state
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [atsFeedback, setAtsFeedback] = useState<{ strengths: string[]; critical_feedback: string[]; suggested_skills: string[] } | null>(null);
  const [atsLoading, setAtsLoading] = useState(false);

  // Profile data for defaults / contact info
  const [profileName, setProfileName] = useState('Your Name');
  const [profileContact, setProfileContact] = useState({ email: '', phone: '', location: '' });

  // 1. Load profile details (and defaults if creating new resume)
  useEffect(() => {
    const loadProfileDefaults = async () => {
      if (!session) return;
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          setProfileName(data.full_name || 'Your Name');
          setProfileContact({
            email: data.email || session.user.email || '',
            phone: data.phone || '',
            location: data.location || '',
          });
          
          if (!id) {
            setSkills(data.skills || []);
            if (data.education && data.education.length > 0) {
              setEduText(`${data.education[0].degree || ''} at ${data.education[0].school || ''}`);
            }
            if (data.experience && data.experience.length > 0) {
              setExpText(`${data.experience[0].title || ''} \n${data.experience[0].details || ''}`);
            }
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadProfileDefaults();
  }, [session, id]);

  // 2. Load Resume details if editing
  useEffect(() => {
    const loadResumeData = async () => {
      if (!id || !session) return;
      try {
        const { data, error } = await supabase
          .from('resumes')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        if (data) {
          setTitle(data.title);
          setTemplate(data.template_used);
          if (data.content) {
            setSkills(data.content.skills || []);
            setEduText(data.content.education_details || '');
            setExpText(data.content.experience_details || '');
            setProjText(data.content.project_details || '');
            
            // Load extra section details
            setInternshipsText(data.content.internships_details || '');
            setCertsText(data.content.certificates_details || '');
            setAchievementsText(data.content.achievements_details || '');
            setCustomHeading(data.content.custom_section_heading || 'Other Details');
            setCustomContent(data.content.custom_section_content || '');
            setAvatarBase64(data.content.avatar_base64 || '');
          }
          setAtsScore(data.ats_score);
        }
      } catch (err) {
        console.error("Failed to load resume details:", err);
      }
    };
    loadResumeData();
  }, [id, session]);

  // 3. Pre-fill template and mock content if navigated from templates gallery
  useEffect(() => {
    if (!id && session) {
      const templateParam = searchParams.get('template');
      const roleParam = searchParams.get('role');

      if (templateParam) setTemplate(templateParam);
      if (roleParam) {
        setTitle(`${roleParam} Resume`);
        
        // Populate custom resume details matching the selected role
        const roleLower = roleParam.toLowerCase();
        
        if (roleLower.includes("developer") || roleLower.includes("engineer") || roleLower.includes("architect")) {
          setSkills(["React", "TypeScript", "Node.js", "FastAPI", "PostgreSQL", "Docker", "Git", "REST APIs"]);
          setEduText("Bachelor of Science in Computer Science\nUniversity of California, Berkeley (2020 - 2024)");
          setExpText(`Software Engineer Intern | Tech Giants Inc. (2023 - Present)\n- Developed secure backend REST APIs using FastAPI and Node.js.\n- Implemented state-management components using React & TypeScript.\n- Optimized query speeds by 25% by structuring Postgres database indexing.`);
          setProjText(`Full-Stack E-Commerce Portal:\n- Crafted a complete shopping platform with Vite React, Tailwind, and Supabase.\n- Automated payment gateway microservices using serverless cloud functions.`);
          setInternshipsText(`Frontend Developer Intern | Startup Spark (Summer 2022)\n- Styled clean design components for a customer analytics web dashboard.`);
          setCertsText(`- AWS Certified Developer Associate\n- Certified Scrum Master (CSM)`);
          setAchievementsText(`- Placed 1st at Berkeley CodeSprint Hackathon 2023.\n- Achieved 98% code coverage on mission critical backend migrations.`);
        } else if (roleLower.includes("designer") || roleLower.includes("ui") || roleLower.includes("ux")) {
          setSkills(["Figma", "Adobe XD", "Framer", "Prototyping", "User Research", "Wireframing", "Tailwind CSS"]);
          setEduText("Bachelor of Fine Arts in Interaction Design\nSchool of Visual Arts, NY (2019 - 2023)");
          setExpText(`UI/UX Designer | Creative Studio (2023 - Present)\n- Conducted user interviews and generated user persona maps for SaaS software.\n- Built interactive Figma prototypes, reducing front-end iteration times by 40%.\n- Styled responsive layouts using CSS flexbox grids and tailwind variables.`);
          setProjText(`Mobile Banking App Redesign:\n- Restructured user journey flows, increasing conversion ratios by 15%.\n- Implemented detailed design system components for multi-device viewports.`);
          setCertsText(`- Interaction Design Foundation Certificate\n- Google UX Design Professional Certificate`);
          setAchievementsText(`- UI design featured in Behance Interaction Design Showcase.\n- Designed onboarding flows which reduced churn rate by 22%.`);
        } else if (roleLower.includes("manager") || roleLower.includes("lead") || roleLower.includes("executive")) {
          setSkills(["Agile/Scrum", "Product Roadmap", "Jira", "Market Analysis", "Stakeholder Alignment", "A/B Testing"]);
          setEduText("Master of Business Administration (MBA)\nHarvard Business School (2021 - 2023)");
          setExpText(`Product Manager | Enterprise Solutions (2023 - Present)\n- Led a cross-functional squad of 8 engineers and designers to launch a SaaS product.\n- Defined product vision, KPI trackers, and priority backlogs in Jira.\n- Increased user retention rate by 18% through user feedback loops and iterations.`);
          setProjText(`AI Analytics Integration:\n- Spearheaded integration of AI metrics analytics, driving 200k weekly active users.\n- Automated client onboarding dashboard metrics, reducing support loads by 30%.`);
          setCertsText(`- Product Management Certification (Product School)\n- Project Management Professional (PMP)`);
        } else {
          setSkills(["Project Management", "Data Analysis", "Communication", "Microsoft Office", "Problem Solving"]);
          setEduText("Bachelor of Business Administration\nUniversity of Michigan (2018 - 2022)");
          setExpText(`Operations Specialist | Global Solutions (2022 - Present)\n- Streamlined daily operations workflows, improving overall efficiency by 20%.\n- Compiled weekly reports on operational metrics for regional managers.`);
          setProjText(`Process Automation Project:\n- Introduced automated workflows, decreasing manual entry times by 10 hours weekly.`);
        }
      }
    }
  }, [searchParams, id, session]);

  const triggerSavePrompt = () => {
    setShowSaveModal(true);
  };

  const executeSave = async () => {
    if (!session) return;
    setLoading(true);
    setAlert(null);

    const payload = {
      user_id: session.user.id,
      title,
      template_used: template,
      content: {
        skills,
        education_details: eduText,
        experience_details: expText,
        project_details: projText,
        internships_details: internshipsText,
        certificates_details: certsText,
        achievements_details: achievementsText,
        custom_section_heading: customHeading,
        custom_section_content: customContent,
        avatar_base64: avatarBase64
      },
      status: 'draft',
      updated_at: new Date().toISOString(),
    };

    try {
      let error;
      if (id) {
        const { error: updateError } = await supabase
          .from('resumes')
          .update(payload)
          .eq('id', id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('resumes')
          .insert(payload);
        error = insertError;
      }

      if (error) throw error;

      setShowSaveModal(false);
      setAlert({ type: 'success', message: 'Resume document saved successfully!' });
      setTimeout(() => navigate('/resume/list'), 1500);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to save resume.' });
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeATS = async () => {
    if (!session) return;
    setAtsLoading(true);
    setAlert(null);

    try {
      // 1. Save Resume draft to Supabase to fetch unique id
      const { data, error } = await supabase
        .from('resumes')
        .insert({
          user_id: session.user.id,
          title,
          template_used: template,
          content: {
            skills,
            education_details: eduText,
            experience_details: expText,
            project_details: projText,
            internships_details: internshipsText,
            certificates_details: certsText,
            achievements_details: achievementsText,
            custom_section_heading: customHeading,
            custom_section_content: customContent,
            avatar_base64: avatarBase64
          },
          status: 'draft',
        })
        .select()
        .single();

      if (error) throw error;

      // 2. Call ATS Analyze API
      const res = await apiClient.post('/api/resume/analyze', {
        resume_id: data.id,
      });

      setAtsScore(res.data.ats_score);
      setAtsFeedback({
        strengths: res.data.strengths || [],
        critical_feedback: res.data.critical_feedback || [],
        suggested_skills: res.data.suggested_skills || [],
      });
      
      setAlert({ type: 'success', message: 'ATS evaluation completed successfully.' });
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'ATS analysis failed.' });
    } finally {
      setAtsLoading(false);
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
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

  const toolbarTabs = [
    { id: 'layouts', label: 'Layouts', icon: <LayoutIcon className="h-4 w-4" /> },
    { id: 'contact', label: 'Details', icon: <User className="h-4 w-4" /> },
    { id: 'skills', label: 'Skills', icon: <Award className="h-4 w-4" /> },
    { id: 'experience', label: 'Exp', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'internships', label: 'Interns', icon: <Briefcase className="h-4 w-4 text-amber-500" /> },
    { id: 'education', label: 'Edu', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'projects', label: 'Projects', icon: <Folder className="h-4 w-4" /> },
    { id: 'certificates', label: 'Certs', icon: <Award className="h-4 w-4 text-emerald-500" /> },
    { id: 'achievements', label: 'Awards', icon: <Award className="h-4 w-4 text-rose-500" /> },
    { id: 'custom', label: 'Others', icon: <FileText className="h-4 w-4 text-slate-500" /> }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-slate-50 overflow-hidden print:h-auto print:bg-white print:overflow-visible">
      
      {/* Top Canva Editor Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-slate-800 z-10 print:hidden select-none">
        <div className="flex items-center gap-3">
          <FileText className="h-4 w-4 text-indigo-600" />
          <span className="font-bold text-xs sm:text-sm text-slate-900 border-b border-slate-100 px-1 py-0.5 max-w-xs truncate">{title}</span>
          
          {/* 1-Page vs 2-Page Format Switcher */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 ml-2">
            <button
              type="button"
              onClick={() => setPageFormat('1-page')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                pageFormat === '1-page'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>📄 1-Page</span>
            </button>
            <button
              type="button"
              onClick={() => setPageFormat('2-page')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                pageFormat === '2-page'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>📑 2-Page</span>
            </button>
          </div>
        </div>

        {/* Action button bar */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAnalyzeATS}
            disabled={atsLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 font-bold px-3 py-1.5 text-3xs tracking-wider uppercase transition text-slate-700 disabled:opacity-50"
          >
            {atsLoading ? (
              <RotateCw className="h-3 w-3 animate-spin text-slate-500" />
            ) : (
              <Sparkles className="h-3 w-3 text-indigo-600" />
            )}
            <span>ATS Analyze</span>
          </button>
          
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 font-bold px-3 py-1.5 text-3xs tracking-wider uppercase transition text-slate-700"
          >
            <FileDown className="h-3 w-3 text-emerald-600" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={triggerSavePrompt}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-bold px-3.5 py-1.5 text-3xs tracking-wider uppercase transition text-white shadow-sm"
          >
            <Save className="h-3 w-3" />
            <span>Save Design</span>
          </button>
        </div>
      </div>

      {alert && (
        <div className="px-6 py-2 bg-slate-50 print:hidden">
          <AlertBanner type={alert.type} message={alert.message} />
        </div>
      )}

      {/* Main Canva Split Screen Area */}
      <div className="flex flex-1 overflow-hidden relative print:overflow-visible">
        
        {/* 1. Thin Left Icon Sidebar (Canva Tool Icons) */}
        <div className="w-14 bg-slate-50 border-r border-slate-200 flex flex-col items-center py-3 gap-0.5 z-10 print:hidden select-none overflow-y-auto">
          {toolbarTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex flex-col items-center justify-center py-2.5 text-center gap-0.5 transition-colors border-l-2 ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600 bg-slate-100'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
              }`}
            >
              {tab.icon}
              <span className="text-[9px] font-bold mt-1 uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* 2. Expanded Dynamic Form Editor Drawer */}
        <div className="w-72 bg-white border-r border-slate-200 flex flex-col overflow-y-auto text-slate-700 print:hidden select-none">
          
          {/* Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-extrabold text-[11px] uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-indigo-600" />
              {activeTab}
            </h3>
            <span className="text-[9px] text-slate-400 font-bold uppercase">Properties</span>
          </div>

          {/* Form Content body based on active tab state */}
          <div className="p-4 flex-1 space-y-4">
            
            {/* layouts tab */}
            {activeTab === 'layouts' && (
              <div className="space-y-3">
                <p className="text-[10px] text-slate-500 leading-normal">Choose your distinct structural template. The canvas on the right will swap styles dynamically.</p>
                <div className="space-y-2">
                  {[
                    { id: 'creative', name: 'Silicon Valley Two-Column', desc: 'Dark high-contrast sidebar, profile avatar, modern timeline.', color: 'bg-indigo-600' },
                    { id: 'classic', name: 'Harvard Ivy League ATS', desc: 'Serif academic typography, centered elegant rules.', color: 'bg-slate-700' },
                    { id: 'executive', name: 'Executive Navy & Gold', desc: 'Deep slate banner with warm gold accents and leadership sections.', color: 'bg-amber-600' },
                    { id: 'developer', name: 'Terminal & Code Engineer', desc: 'Monospace code tags, production stack badges, dark header.', color: 'bg-emerald-500' },
                    { id: 'startup', name: 'Startup Teal & Emerald', desc: 'Vibrant gradient banner, impact metrics, and clean card borders.', color: 'bg-teal-500' },
                    { id: 'minimalist', name: 'Swiss Minimalist Grid', desc: 'High-contrast black & white, numbered 01/02 sections.', color: 'bg-slate-300' },
                  ].map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setTemplate(t.id)}
                      className={`cursor-pointer border rounded-xl p-3 flex flex-col justify-between min-h-[68px] shadow-xs transition-all ${
                        template === t.id
                          ? 'border-indigo-600 ring-2 ring-indigo-500/15 bg-indigo-50/40'
                          : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-xs text-slate-900">{t.name}</h4>
                          <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                            {pageFormat}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1 leading-normal">{t.desc}</p>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        <div className={`h-2 w-5 rounded-sm ${t.color}`}></div>
                        <span className="text-[9px] text-slate-400 capitalize">{t.id} template</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* contact tab */}
            {activeTab === 'contact' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500">Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-955 placeholder-slate-400 focus:bg-white focus:border-indigo-500 text-xs outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500">Email Address</label>
                  <input
                    type="email"
                    value={profileContact.email}
                    onChange={(e) => setProfileContact({ ...profileContact, email: e.target.value })}
                    className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-955 placeholder-slate-400 focus:bg-white focus:border-indigo-500 text-xs outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500">Phone</label>
                  <input
                    type="text"
                    value={profileContact.phone}
                    onChange={(e) => setProfileContact({ ...profileContact, phone: e.target.value })}
                    className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-955 placeholder-slate-400 focus:bg-white focus:border-indigo-500 text-xs outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500">Location</label>
                  <input
                    type="text"
                    value={profileContact.location}
                    onChange={(e) => setProfileContact({ ...profileContact, location: e.target.value })}
                    className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-955 placeholder-slate-400 focus:bg-white focus:border-indigo-500 text-xs outline-none"
                  />
                </div>

                {/* Avatar Photo Selector */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500">Profile Photo</label>
                  <div className="flex items-center gap-3">
                    {avatarBase64 ? (
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden border border-slate-200 shadow-3xs group">
                        <img src={avatarBase64} alt="avatar" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setAvatarBase64('')}
                          className="absolute inset-0 bg-red-600/90 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-[8px] font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="h-12 w-12 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-450 text-[10px]">
                        No Photo
                      </div>
                    )}
                    <label className="cursor-pointer bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-[9px] font-bold text-slate-700 transition">
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

              </div>
            )}

            {/* skills tab */}
            {activeTab === 'skills' && (
              <div className="space-y-3">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-500">Technical Skills</label>
                <div className="flex flex-wrap gap-1 p-1.5 border border-slate-200 bg-slate-50 rounded-lg min-h-[42px] items-center">
                  {skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded text-[9px] font-bold"
                    >
                      {skill}
                      <X
                        className="h-2.5 w-2.5 cursor-pointer text-indigo-400 hover:text-indigo-650"
                        onClick={() => handleRemoveSkill(index)}
                      />
                    </span>
                  ))}
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleAddSkill}
                    placeholder="Add tag..."
                    className="flex-grow bg-transparent border-none outline-none text-slate-950 placeholder-slate-400 text-xs py-0.5"
                  />
                </div>
                <p className="text-[9px] text-slate-400 leading-normal">Press Enter or comma to insert skill tags.</p>
              </div>
            )}

            {/* experience tab */}
            {activeTab === 'experience' && (
              <div className="space-y-1.5">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Work Experience History</label>
                <textarea
                  value={expText}
                  onChange={(e) => setExpText(e.target.value)}
                  rows={14}
                  className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-955 text-xs outline-none focus:border-indigo-500 focus:bg-white resize-none font-mono leading-normal"
                  placeholder="Company Name | Job Role (Duration)&#10;- Core achievement metrics"
                />
              </div>
            )}

            {/* internships tab */}
            {activeTab === 'internships' && (
              <div className="space-y-1.5">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Internship Details</label>
                <textarea
                  value={internshipsText}
                  onChange={(e) => setInternshipsText(e.target.value)}
                  rows={12}
                  className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-955 text-xs outline-none focus:border-indigo-500 focus:bg-white resize-none font-mono leading-normal"
                  placeholder="Company | Role (Year)&#10;- Core tasks details"
                />
              </div>
            )}

            {/* education tab */}
            {activeTab === 'education' && (
              <div className="space-y-1.5">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Education Details</label>
                <textarea
                  value={eduText}
                  onChange={(e) => setEduText(e.target.value)}
                  rows={8}
                  className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-955 text-xs outline-none focus:border-indigo-500 focus:bg-white resize-none font-mono leading-normal"
                  placeholder="Degree | Institution Name (Year)"
                />
              </div>
            )}

            {/* projects tab */}
            {activeTab === 'projects' && (
              <div className="space-y-1.5">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Key Projects</label>
                <textarea
                  value={projText}
                  onChange={(e) => setProjText(e.target.value)}
                  rows={10}
                  className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-955 text-xs outline-none focus:border-indigo-500 focus:bg-white resize-none font-mono leading-normal"
                  placeholder="Project Name:&#10;- Core details and tech stack used"
                />
              </div>
            )}

            {/* certificates tab */}
            {activeTab === 'certificates' && (
              <div className="space-y-1.5">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Certifications</label>
                <textarea
                  value={certsText}
                  onChange={(e) => setCertsText(e.target.value)}
                  rows={8}
                  className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-955 text-xs outline-none focus:border-indigo-500 focus:bg-white resize-none font-mono leading-normal"
                  placeholder="e.g. - AWS Developer Associate (2024)"
                />
              </div>
            )}

            {/* achievements tab */}
            {activeTab === 'achievements' && (
              <div className="space-y-1.5">
                <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Key Achievements</label>
                <textarea
                  value={achievementsText}
                  onChange={(e) => setAchievementsText(e.target.value)}
                  rows={8}
                  className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-955 text-xs outline-none focus:border-indigo-500 focus:bg-white resize-none font-mono leading-normal"
                  placeholder="e.g. - Placed 1st in state coding contest"
                />
              </div>
            )}

            {/* custom section tab */}
            {activeTab === 'custom' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Custom Section Header</label>
                  <input
                    type="text"
                    value={customHeading}
                    onChange={(e) => setCustomHeading(e.target.value)}
                    placeholder="e.g. Languages / Interests"
                    className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-955 placeholder-slate-400 focus:bg-white focus:border-indigo-500 text-xs outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[9px] font-extrabold uppercase tracking-wider text-slate-505">Section Content</label>
                  <textarea
                    value={customContent}
                    onChange={(e) => setCustomContent(e.target.value)}
                    rows={8}
                    className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-slate-955 text-xs outline-none focus:border-indigo-500 focus:bg-white resize-none font-mono leading-normal"
                    placeholder="Provide details..."
                  />
                </div>
              </div>
            )}

          </div>

          {/* ATS score notification badge inside sidebar */}
          {atsScore !== null && (
            <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  ATS Match Score
                </span>
                <span className="text-xs font-black text-indigo-600">{atsScore}%</span>
              </div>
              
              <div className="space-y-1 text-[9px]">
                {atsFeedback?.critical_feedback && atsFeedback.critical_feedback.length > 0 && (
                  <div className="text-rose-600 leading-normal">
                    <strong>Critical Gap:</strong> {atsFeedback.critical_feedback[0]}
                  </div>
                )}
                {atsFeedback?.suggested_skills && atsFeedback.suggested_skills.length > 0 && (
                  <div className="text-amber-600 leading-normal">
                    <strong>Suggested Skill:</strong> {atsFeedback.suggested_skills.slice(0, 2).join(', ')}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* 3. Right Canva Workspace Area (Realistic Floating Sheet Workspace) */}
        <div className="flex-grow bg-slate-100/70 overflow-y-auto flex flex-col justify-between items-center z-0 select-none print:p-0 print:bg-white print:overflow-visible relative">
          
          <div className="p-6 sm:p-10 w-full flex justify-center items-start flex-grow">
            <div className="w-full max-w-[730px] transition-all duration-300 print:max-w-none print:w-full print:p-0 print:m-0">
              
              {/* Interactive Canvas Previews */}
              <div className="cursor-pointer relative group print:cursor-default">
                <ResumePreview
                  title={title}
                  templateUsed={template}
                  pageFormat={pageFormat}
                  activePage={activePage}
                  content={{
                    skills,
                    education_details: eduText,
                    experience_details: expText,
                    project_details: projText,
                    internships_details: internshipsText,
                    certificates_details: certsText,
                    achievements_details: achievementsText,
                    custom_section_heading: customHeading,
                    custom_section_content: customContent,
                    avatar_base64: avatarBase64
                  }}
                  fullName={profileName}
                  email={profileContact.email}
                  phone={profileContact.phone}
                  location={profileContact.location}
                />
                
                {/* Overlay prompt indicating interactive clicks */}
                <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-start items-end p-2 pointer-events-none print:hidden">
                  <span className="bg-indigo-600 text-white font-bold text-[9px] px-2 py-0.5 rounded shadow-md uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="h-2.5 w-2.5" />
                    Interactive Layout Canvas
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Excel-style Sheet Navigation Bar at Bottom */}
          {pageFormat === '2-page' && (
            <div className="sticky bottom-0 w-full bg-white/95 backdrop-blur-md border-t border-slate-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-lg z-20 print:hidden">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-indigo-600" />
                  Excel Sheets:
                </span>
                
                {/* Sheet 1 Button */}
                <button
                  type="button"
                  onClick={() => setActivePage(1)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    activePage === 1
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-500/20'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Sheet 1 / Page 1 (Profile & Experience)</span>
                </button>

                {/* Sheet 2 Button */}
                <button
                  type="button"
                  onClick={() => setActivePage(2)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    activePage === 2
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-500/20'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Sheet 2 / Page 2 (Portfolio & Credentials)</span>
                </button>

                {/* View Both Sheets Button */}
                <button
                  type="button"
                  onClick={() => setActivePage('both')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    activePage === 'both'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-500/20'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>📑 Both Sheets</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span>Active Canvas:</span>
                <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold px-2 py-0.5 rounded text-[11px]">
                  {activePage === 'both' ? 'Both Sheets (1 & 2)' : `Page ${activePage} of 2`}
                </span>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Save Name Prompt Modal Dialog */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 print:hidden">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 mx-4">
            <h3 className="font-extrabold text-slate-900 text-base">Save Resume Design</h3>
            <p className="text-xs text-slate-500 leading-relaxed">Please name your custom resume design document so you can easily reference it in job compatibility audits later.</p>
            <div className="space-y-1">
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Document Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Java Engineer Resume"
                className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 focus:bg-white focus:border-indigo-500 text-sm outline-none font-semibold"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={executeSave}
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold text-white shadow-sm transition flex items-center gap-1.5"
              >
                {loading && <RotateCw className="h-3.5 w-3.5 animate-spin" />}
                Confirm Save
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
