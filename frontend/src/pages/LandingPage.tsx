import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Mic, 
  FileText, 
  Globe, 
  ChevronRight, 
  ChevronLeft,
  ShieldCheck, 
  Search,
  Activity,
  Star
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { session } = useAuth();

  // Active slide state
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const modules = [
    {
      id: 'resume',
      title: 'AI Resume & ATS Scorer',
      tag: '📄 ATS Score: 98%',
      tagColor: 'from-emerald-500 to-teal-500',
      gradient: 'from-indigo-500 via-purple-500 to-pink-500',
      bgGlow: 'bg-indigo-500/15',
      image: '/resume.webp',
      badge: 'Real-Time Gemini AI Review',
      headline: 'Build Resumes That Beat Enterprise ATS Bots',
      desc: 'Deep AI scanning checks your keyword density, formatting, and impact metrics to give you a realistic 0-100 score and high-value skill recommendations.',
      perks: [
        'Real-time ATS keyword optimization',
        'Automatic profile extraction from PDF',
        'Modern exportable PDF templates'
      ]
    },
    {
      id: 'jobs',
      title: 'Live Real-World Job Search',
      tag: '💼 10,000+ Live Jobs',
      tagColor: 'from-blue-500 to-indigo-500',
      gradient: 'from-blue-500 via-indigo-500 to-violet-500',
      bgGlow: 'bg-blue-500/15',
      image: '/job.jpeg',
      badge: 'Live JSearch API Feed',
      headline: 'Find Worldwide Openings & Match Resume in 1-Click',
      desc: 'Direct connection to real-time postings across LinkedIn, Indeed, and Google Jobs. Filter by your tech stack and calculate ATS compatibility before applying.',
      perks: [
        'Live global openings (Remote, India, US)',
        '1-click resume compatibility analysis',
        'Direct apply links to official portals'
      ]
    },
    {
      id: 'interview',
      title: 'Voice AI Mock Interview Studio',
      tag: '🎙 Voice AI Active',
      tagColor: 'from-amber-500 to-orange-500',
      gradient: 'from-purple-500 via-pink-500 to-rose-500',
      bgGlow: 'bg-purple-500/15',
      image: '/mock interview.png',
      badge: 'Microphone & Speech AI',
      headline: 'Practice Realistic Voice Interviews with Real Feedback',
      desc: 'Simulate company-specific interview rounds with voice speech recognition and audio question readouts. Receive instant scores and STAR-model answers.',
      perks: [
        'Hands-free microphone voice answering',
        'AI speech audio question readouts',
        'Instant scoring and model STAR answers'
      ]
    }
  ];

  // Auto-play animation every 4 seconds
  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setActiveTab((prev) => (prev + 1) % modules.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isHovered, modules.length]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/30 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white overflow-x-hidden">
      
      {/* ─── Cute Glow Blobs ─── */}
      <div className="fixed -top-40 -left-40 w-96 h-96 bg-purple-300/25 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="fixed top-1/3 -right-40 w-96 h-96 bg-indigo-300/25 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 left-1/3 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl pointer-events-none" />

      {/* ─── Top Floating Modern Navbar ─── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/70 shadow-sm transition-all">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-18 items-center justify-between py-3.5">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white shadow-md shadow-indigo-500/25 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-slate-900 tracking-tight font-black text-xl leading-none">
                  SkillBridge <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">AI</span>
                </span>
                <span className="text-[10px] text-indigo-600/80 font-extrabold tracking-wider uppercase mt-1">
                  ✨ AI Career Workspace
                </span>
              </div>
            </Link>

          </div>
        </div>
      </header>

      {/* ─── Hero Section with Split Interactive Showcase ─── */}
      <section className="relative pt-8 pb-16 lg:pt-12 lg:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            
            {/* Cute Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-black text-indigo-700 shadow-sm animate-bounce-slow">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span>✨ Your Ultimate AI Career Co-Pilot</span>
              <span className="bg-indigo-600 text-white text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">
                2026 Edition
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-5.5xl font-black tracking-tight text-slate-900 leading-[1.15]">
              Level Up Your Tech Career with <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">SkillBridge AI</span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
              Build ATS-grade resumes, explore live real-world job openings, and practice voice mock interviews with Google Gemini AI.
            </p>

            {/* Action Buttons - Only Get Started Free */}
            <div className="flex items-center justify-center lg:justify-start pt-2">
              <Link
                to={session ? "/dashboard" : "/signup"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white px-9 py-4 text-base font-black shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-105 transition duration-200"
              >
                <span>{session ? "Open Your Dashboard" : "Get Started Free 🚀"}</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>

            {/* Social Proof Avatars */}
            <div className="flex items-center justify-center lg:justify-start gap-3 pt-3">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 text-white text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  JD
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 text-white text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  SK
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 text-white text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  AK
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
                  +5k
                </div>
              </div>
              <div className="text-left text-xs font-semibold text-slate-600">
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
                <span className="text-[11px] text-slate-500">Used by 5,000+ candidates</span>
              </div>
            </div>

          </div>

          {/* Right Hero Stage: Animated Interactive Carousel Showcase */}
          <div 
            className="lg:col-span-6 relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* Ambient Background Behind Cards */}
            <div className={`absolute -inset-2 rounded-3xl blur-2xl transition-all duration-700 ${modules[activeTab].bgGlow}`} />

            {/* Main Stage Card */}
            <div className="relative bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-slate-300/40 space-y-5 overflow-hidden">
              
              {/* Top Selector Chips */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-1.5">
                  {modules.map((m, idx) => (
                    <button
                      key={m.id}
                      onClick={() => setActiveTab(idx)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-1.5 ${
                        activeTab === idx
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20 scale-105'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                      }`}
                    >
                      <span>{idx + 1}. {m.title.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>

                {/* Next / Prev Controls */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setActiveTab((activeTab - 1 + modules.length) % modules.length)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab((activeTab + 1) % modules.length)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Animated Image Frame */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[16/10] border border-slate-800 shadow-inner group">
                <img
                  key={modules[activeTab].image}
                  src={modules[activeTab].image}
                  alt={modules[activeTab].title}
                  className="w-full h-full object-contain transform transition-all duration-700 ease-out hover:scale-105 animate-in fade-in zoom-in-95"
                />

                {/* Cute Floating Tag Badge on top of image */}
                <div className="absolute top-3 right-3 bg-slate-900/90 backdrop-blur-md border border-slate-700 text-white text-xs font-extrabold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                  <span>{modules[activeTab].tag}</span>
                </div>

                <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md text-slate-900 text-[11px] font-black px-3 py-1 rounded-lg border border-slate-200 shadow-md">
                  {modules[activeTab].badge}
                </div>
              </div>

              {/* Bottom Info Details */}
              <div className="space-y-3 pt-1">
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {modules[activeTab].headline}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {modules[activeTab].desc}
                </p>

                {/* 3 bullet checkmarks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {modules[activeTab].perks.map((p, pIdx) => (
                    <div key={pIdx} className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ─── Moving Ticker / Feature Badges Banner ─── */}
      <section className="py-6 bg-indigo-600 text-white overflow-hidden shadow-inner">
        <div className="flex items-center gap-8 whitespace-nowrap animate-marquee">
          <div className="flex items-center gap-8 font-bold text-xs sm:text-sm uppercase tracking-wider">
            <span className="flex items-center gap-2">🚀 AI ATS Resume Scorer</span>
            <span>•</span>
            <span className="flex items-center gap-2">🌐 JSearch Live Job Engine</span>
            <span>•</span>
            <span className="flex items-center gap-2">🎙 Voice AI Mock Interviews</span>
            <span>•</span>
            <span className="flex items-center gap-2">📊 GitHub & LeetCode Integration</span>
            <span>•</span>
            <span className="flex items-center gap-2">⚡ 98.4% ATS Compatibility</span>
            <span>•</span>
            <span className="flex items-center gap-2">🏆 Gemini 2026 AI Engine</span>
            <span>•</span>
            <span className="flex items-center gap-2">🚀 AI ATS Resume Scorer</span>
            <span>•</span>
            <span className="flex items-center gap-2">🌐 JSearch Live Job Engine</span>
            <span>•</span>
            <span className="flex items-center gap-2">🎙 Voice AI Mock Interviews</span>
            <span>•</span>
            <span className="flex items-center gap-2">📊 GitHub & LeetCode Integration</span>
          </div>
        </div>
      </section>

      {/* ─── 3 Feature Cards Grid (Clean Presentation) ─── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        
        <div className="text-center space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-indigo-600">The Power of SkillBridge</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Designed for Modern Tech Careers
          </h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto">
            Everything you need to master your technical profile, discover relevant opportunities, and succeed in hiring rounds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1: Resume Builder */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-indigo-300 hover:-translate-y-1 transition duration-200 space-y-4 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                1. AI ATS Resume Builder
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Scan your resume against enterprise ATS benchmarks. Gemini AI evaluates keyword density, quantifiable accomplishments, and formatting to maximize interview callbacks.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-indigo-600">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Real-Time Scoring & PDF Generation</span>
            </div>
          </div>

          {/* Card 2: Live Job Search */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-emerald-300 hover:-translate-y-1 transition duration-200 space-y-4 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                2. Live Job Search Engine
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Direct integration with live job feeds (LinkedIn, Indeed, Google Jobs) via JSearch API. Filter by your skills, target role, and location with 1-click ATS compatibility evaluation.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-emerald-600">
              <Search className="w-4 h-4 text-emerald-500" />
              <span>Global Live Feed & Direct Apply Links</span>
            </div>
          </div>

          {/* Card 3: Voice Mock Interviews */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-amber-300 hover:-translate-y-1 transition duration-200 space-y-4 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                3. Voice AI Mock Interviews
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Practice speech answering via microphone or text with real company questions. AI evaluates technical correctness, communication clarity, and delivers STAR-model answers.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-amber-700">
              <Activity className="w-4 h-4 text-amber-500" />
              <span>Speech Recognition & Instant Feedback</span>
            </div>
          </div>

        </div>

      </section>

      {/* ─── Final High-Energy CTA Banner ─── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-950 border border-indigo-500/30 rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-2xl relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Empower Your Tech Career Today</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight max-w-2xl mx-auto">
            Ready to Land Your Dream Tech Role?
          </h2>

          <p className="text-indigo-200 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Create your account today and start building ATS-optimized resumes, matching live openings, and acing voice mock interviews with SkillBridge AI.
          </p>

          <div className="pt-2">
            <Link
              to={session ? "/dashboard" : "/signup"}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-white text-indigo-950 hover:bg-slate-100 px-9 py-4 text-sm sm:text-base font-black shadow-xl hover:scale-105 transition duration-200"
            >
              <span>{session ? "Open Your Dashboard" : "Get Started Free with SkillBridge AI"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Clean Minimal Footer ─── */}
      <footer className="border-t border-slate-200 bg-white py-10 px-4 sm:px-6 lg:px-8 text-slate-500 text-xs">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center font-black text-xs">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-slate-900 text-sm">
              SkillBridge <span className="text-indigo-600">AI</span>
            </span>
          </div>

          <p className="text-center sm:text-left text-slate-500">
            © {new Date().getFullYear()} SkillBridge AI — All Rights Reserved. Built with ❤️ for ambitious careers.
          </p>

          <div className="flex items-center gap-4 text-slate-600 font-semibold">
            <Link to="/login" className="hover:text-indigo-600 transition">Sign In</Link>
            <Link to="/signup" className="hover:text-indigo-600 transition">Register</Link>
          </div>
        </div>
      </footer>

    </div>
  );
};
