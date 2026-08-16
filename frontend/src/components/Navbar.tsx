import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, 
  User, 
  Menu, 
  X, 
  FileText, 
  Briefcase, 
  Mic, 
  BarChart3, 
  LayoutTemplate,
  LayoutDashboard,
  GraduationCap,
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!session) return null;

  const email = session.user?.email || '';
  const displayName = profile?.full_name || email.split('@')[0];
  const initial = displayName.substring(0, 2).toUpperCase();
  const avatarUrl = profile?.avatar_url;

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4 shrink-0" /> },
    { path: '/profile', label: 'Profile', icon: <User className="h-4 w-4 shrink-0" /> },
    { path: '/resume/templates', label: 'Templates', icon: <LayoutTemplate className="h-4 w-4 shrink-0" /> },
    { path: '/resume/list', label: 'Resumes', icon: <FileText className="h-4 w-4 shrink-0" /> },
    { path: '/job-search', label: 'Job Search', icon: <Briefcase className="h-4 w-4 shrink-0" /> },
    { path: '/interview/new', label: 'Mock Interview', icon: <Mic className="h-4 w-4 shrink-0" /> },
    { path: '/results', label: 'Metrics', icon: <BarChart3 className="h-4 w-4 shrink-0" /> },
  ];

  const isActive = (path: string) => {
    if (path === '/resume/list' && (location.pathname === '/resume/list' || location.pathname.startsWith('/resume/new') || location.pathname.startsWith('/resume/edit'))) return true;
    if (path === '/resume/templates') return location.pathname === '/resume/templates';
    if (path === '/job-search' && (location.pathname === '/job-search' || location.pathname.startsWith('/job-match'))) return true;
    if (path === '/interview/new' && location.pathname.startsWith('/interview/session')) return true;
    return location.pathname === path;
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 transition-all">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          
          {/* Logo */}
          <div className="flex shrink-0 items-center">
            <Link to="/dashboard" className="flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-slate-900 tracking-tight font-extrabold text-base sm:text-lg leading-tight">
                  SkillBridge <span className="text-indigo-600">AI</span>
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-1.5 flex-1 justify-center max-w-3xl">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold whitespace-nowrap transition-all duration-150 shrink-0 ${
                    active
                      ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 border border-transparent'
                  }`}
                >
                  <span className={active ? 'text-indigo-600' : 'text-slate-400'}>
                    {link.icon}
                  </span>
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Profile & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            {/* User Profile Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 rounded-full bg-slate-50/80 p-1 text-sm border border-slate-200/80 pl-1 pr-3 hover:bg-slate-100/80 hover:border-slate-300 transition shrink-0"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-8 w-8 rounded-full object-cover border border-indigo-200"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 text-xs font-bold text-white uppercase shadow-inner">
                    {initial}
                  </div>
                )}
                <span className="text-xs font-semibold text-slate-700 max-w-[100px] sm:max-w-[130px] truncate">
                  {displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              
              {dropdownOpen && (
                <div 
                  className="absolute right-0 z-50 mt-2 w-52 origin-top-right rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-200/50 focus:outline-none animate-in fade-in zoom-in-95 duration-100"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                    <p className="text-xs font-bold text-slate-800 truncate">{email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl transition"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    My Profile
                  </Link>
                  <Link
                    to="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl transition"
                  >
                    <LayoutDashboard className="h-4 w-4 text-slate-400" />
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition mt-1 border-t border-slate-100"
                  >
                    <LogOut className="h-4 w-4 text-red-400" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex items-center justify-center rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none transition border border-slate-200"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pb-4 pt-3 space-y-1.5 shadow-lg">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className={active ? 'text-indigo-600' : 'text-slate-400'}>
                  {link.icon}
                </span>
                <span>{link.label}</span>
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
